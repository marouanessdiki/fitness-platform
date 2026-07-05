package com.fitness.platform.service;

import com.fitness.platform.entity.Article;
import com.fitness.platform.repository.ArticleRepository;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.logging.Logger;

@Service
public class ArticleScraperService {

    private static final Logger logger = Logger.getLogger(ArticleScraperService.class.getName());

    @Autowired
    private ArticleRepository articleRepository;

    private static final String USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36";

    /**
     * Scrape article content from URL
     */
    public Article scrapeArticle(String url) {
        try {
            logger.info("Scraping article from: " + url);

            Document doc = Jsoup.connect(url)
                    .userAgent(USER_AGENT)
                    .timeout(10000)
                    .get();

            Article article = new Article();

            // Extract title - try multiple selectors
            String title = extractTitle(doc);
            article.setTitle(title);

            // Extract content (combine all paragraphs)
            StringBuilder content = new StringBuilder();
            Elements paragraphs = doc.select("article p, .article-content p, .post-content p, .entry-content p");

            if (paragraphs.isEmpty()) {
                // Fallback: try to get all paragraphs
                paragraphs = doc.select("p");
            }

            for (Element p : paragraphs) {
                String text = p.text();
                if (text.length() > 50) { // Only add substantial paragraphs
                    content.append(text).append("\n\n");
                }
            }

            if (content.length() == 0) {
                logger.warning("No content extracted from: " + url);
                return null;
            }

            article.setContent(content.toString().trim());

            // Extract meta description as summary
            Element metaDesc = doc.select("meta[name=description]").first();
            if (metaDesc != null) {
                article.setSummary(metaDesc.attr("content"));
            } else {
                // Use first 200 characters of content as summary
                String summaryText = content.toString().trim();
                article.setSummary(summaryText.substring(0, Math.min(200, summaryText.length())) + "...");
            }

            // Extract image
            Element ogImage = doc.select("meta[property=og:image]").first();
            if (ogImage != null) {
                article.setImageUrl(ogImage.attr("content"));
            } else {
                // Try to find first article image
                Element firstImg = doc.select("article img, .article-content img").first();
                if (firstImg != null) {
                    article.setImageUrl(firstImg.absUrl("src"));
                }
            }

            // Extract author
            Element authorMeta = doc.select("meta[name=author]").first();
            if (authorMeta != null) {
                article.setAuthor(authorMeta.attr("content"));
            } else {
                // Try other author selectors
                Element author = doc.select(".author-name, .author, [rel=author]").first();
                if (author != null) {
                    article.setAuthor(author.text());
                }
            }

            // Set metadata
            article.setSourceUrl(url);
            article.setScrapedAt(LocalDateTime.now());
            article.setIsPublished(false); // Require manual review before publishing
            article.setReadTimeMinutes(calculateReadTime(content.toString()));

            logger.info("Successfully scraped article: " + title);
            return article;

        } catch (Exception e) {
            logger.severe("Error scraping article from " + url + ": " + e.getMessage());
            return null;
        }
    }

    /**
     * Extract title with multiple fallback strategies
     */
    private String extractTitle(Document doc) {
        // Try h1 first
        Element h1 = doc.select("h1").first();
        if (h1 != null && !h1.text().isEmpty()) {
            return h1.text();
        }

        // Try og:title
        Element ogTitle = doc.select("meta[property=og:title]").first();
        if (ogTitle != null && !ogTitle.attr("content").isEmpty()) {
            return ogTitle.attr("content");
        }

        // Fallback to page title
        return doc.title();
    }

    /**
     * Calculate estimated read time based on word count
     */
    private Integer calculateReadTime(String content) {
        int wordCount = content.split("\\s+").length;
        return Math.max(1, wordCount / 200); // 200 words per minute
    }

    /**
     * Scrape multiple articles from a listing page
     */
    public List<Article> scrapeArticleListing(String listingUrl, String articleSelector, String category) {
        List<Article> articles = new ArrayList<>();

        try {
            logger.info("Scraping listing page: " + listingUrl);

            Document doc = Jsoup.connect(listingUrl)
                    .userAgent(USER_AGENT)
                    .timeout(10000)
                    .get();

            Elements articleLinks = doc.select(articleSelector);
            logger.info("Found " + articleLinks.size() + " article links");

            int count = 0;
            for (Element link : articleLinks) {
                if (count >= 5) break; // Limit to 5 articles per run to be respectful

                String articleUrl = link.absUrl("href");
                if (!articleUrl.isEmpty() && !articleRepository.existsBySourceUrl(articleUrl)) {
                    Article article = scrapeArticle(articleUrl);
                    if (article != null) {
                        article.setCategory(category);
                        articles.add(article);
                        count++;
                    }

                    // Be respectful - wait between requests
                    Thread.sleep(3000);
                }
            }

        } catch (Exception e) {
            logger.severe("Error scraping listing from " + listingUrl + ": " + e.getMessage());
        }

        return articles;
    }

    /**
     * Save articles to database (skip duplicates)
     */
    @Transactional
    public void saveArticles(List<Article> articles) {
        int saved = 0;
        for (Article article : articles) {
            // Check if article with same source URL already exists
            if (article.getSourceUrl() != null &&
                !articleRepository.existsBySourceUrl(article.getSourceUrl())) {
                articleRepository.save(article);
                saved++;
                logger.info("Saved article: " + article.getTitle());
            } else {
                logger.info("Skipping duplicate article: " + article.getTitle());
            }
        }
        logger.info("Saved " + saved + " new articles");
    }

    /**
     * Scheduled job to scrape articles daily at 3 AM
     * Cron format: second minute hour day month weekday
     */
    @Scheduled(cron = "0 0 3 * * *")
    @Transactional
    public void scheduledScraping() {
        logger.info("Starting scheduled article scraping...");

        List<Article> allArticles = new ArrayList<>();

        try {
            // Scrape from Men's Health Fitness Section
            // Using RSS feed approach which is more reliable
            allArticles.addAll(scrapeMensHealthFitness());

            // Scrape from Bodybuilding.com articles
            allArticles.addAll(scrapeBodybuildingArticles());

            // Save to database
            saveArticles(allArticles);

            logger.info("Scheduled scraping completed. Scraped " + allArticles.size() + " articles.");
        } catch (Exception e) {
            logger.severe("Error during scheduled scraping: " + e.getMessage());
        }
    }

    /**
     * Manual scraping trigger endpoint (can be called via REST API)
     */
    public void manualScrape() {
        logger.info("Manual scraping triggered...");
        scheduledScraping();
    }

    /**
     * Scrape Men's Health fitness articles
     */
    private List<Article> scrapeMensHealthFitness() {
        List<Article> articles = new ArrayList<>();

        try {
            // Men's Health has a clean article structure
            String listingUrl = "https://www.menshealth.com/fitness/";

            Document doc = Jsoup.connect(listingUrl)
                    .userAgent(USER_AGENT)
                    .timeout(10000)
                    .get();

            // Look for article links
            Elements articleElements = doc.select("a[href*='/fitness/a']");

            int count = 0;
            for (Element link : articleElements) {
                if (count >= 3) break; // Limit to 3 articles

                String url = link.absUrl("href");
                if (!url.isEmpty() && url.contains("/fitness/a") && !articleRepository.existsBySourceUrl(url)) {
                    Article article = scrapeArticle(url);
                    if (article != null && article.getContent().length() > 200) {
                        article.setCategory("Fitness");
                        articles.add(article);
                        count++;
                        Thread.sleep(3000); // Wait 3 seconds between requests
                    }
                }
            }
        } catch (Exception e) {
            logger.warning("Error scraping Men's Health: " + e.getMessage());
        }

        return articles;
    }

    /**
     * Scrape Bodybuilding.com articles
     */
    private List<Article> scrapeBodybuildingArticles() {
        List<Article> articles = new ArrayList<>();

        try {
            String listingUrl = "https://www.bodybuilding.com/content/";

            Document doc = Jsoup.connect(listingUrl)
                    .userAgent(USER_AGENT)
                    .timeout(10000)
                    .get();

            // Look for article links
            Elements articleElements = doc.select("a.bb-list__link, a[href*='/content/']");

            int count = 0;
            for (Element link : articleElements) {
                if (count >= 3) break;

                String url = link.absUrl("href");
                if (!url.isEmpty() && url.contains("/content/") && !url.equals(listingUrl)
                    && !articleRepository.existsBySourceUrl(url)) {
                    Article article = scrapeArticle(url);
                    if (article != null && article.getContent().length() > 200) {
                        article.setCategory("Training");
                        articles.add(article);
                        count++;
                        Thread.sleep(3000);
                    }
                }
            }
        } catch (Exception e) {
            logger.warning("Error scraping Bodybuilding.com: " + e.getMessage());
        }

        return articles;
    }
}
