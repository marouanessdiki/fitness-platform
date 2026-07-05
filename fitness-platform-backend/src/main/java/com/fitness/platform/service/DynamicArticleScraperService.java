package com.fitness.platform.service;

import com.fitness.platform.entity.Article;
import com.fitness.platform.entity.ScrapingLog;
import com.fitness.platform.entity.ScrapingSource;
import com.fitness.platform.repository.ArticleRepository;
import com.fitness.platform.repository.ScrapingLogRepository;
import com.fitness.platform.repository.ScrapingSourceRepository;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.logging.Logger;

@Service
public class DynamicArticleScraperService {

    private static final Logger logger = Logger.getLogger(DynamicArticleScraperService.class.getName());

    @Autowired
    private ArticleRepository articleRepository;

    @Autowired
    private ScrapingSourceRepository sourceRepository;

    @Autowired
    private ScrapingLogRepository logRepository;

    private static final String USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36";

    /**
     * Scrape from a specific source by ID
     */
    @Transactional
    public ScrapingLog scrapeFromSource(UUID sourceId) {
        ScrapingSource source = sourceRepository.findById(sourceId)
                .orElseThrow(() -> new RuntimeException("Scraping source not found: " + sourceId));

        return scrapeSource(source);
    }

    /**
     * Scrape from all active sources
     */
    @Transactional
    public List<ScrapingLog> scrapeAllActiveSources() {
        List<ScrapingSource> activeSources = sourceRepository.findByIsActiveTrue();
        List<ScrapingLog> logs = new ArrayList<>();

        for (ScrapingSource source : activeSources) {
            try {
                ScrapingLog log = scrapeSource(source);
                logs.add(log);
                Thread.sleep(5000); // 5 second delay between sources
            } catch (Exception e) {
                logger.severe("Error scraping source " + source.getName() + ": " + e.getMessage());
            }
        }

        return logs;
    }

    /**
     * Scrape from all active sources asynchronously
     */
    @Async
    @Transactional
    public void scrapeAllActiveSourcesAsync() {
        logger.info("Starting asynchronous scraping of all active sources...");
        List<ScrapingLog> logs = scrapeAllActiveSources();
        logger.info("Asynchronous scraping completed. Processed " + logs.size() + " sources.");
    }

    /**
     * Scheduled job to scrape all active sources
     */
    @Scheduled(cron = "0 0 3 * * *")
    @Transactional
    public void scheduledScraping() {
        logger.info("Starting scheduled scraping of all active sources...");
        List<ScrapingLog> logs = scrapeAllActiveSources();
        logger.info("Scheduled scraping completed. Processed " + logs.size() + " sources.");
    }

    /**
     * Scrape a single source and log results
     */
    private ScrapingLog scrapeSource(ScrapingSource source) {
        long startTime = System.currentTimeMillis();
        ScrapingLog log = new ScrapingLog(source, "IN_PROGRESS");

        int found = 0;
        int saved = 0;
        int skipped = 0;

        try {
            logger.info("Scraping from source: " + source.getName());

            Document doc = Jsoup.connect(source.getBaseUrl())
                    .userAgent(USER_AGENT)
                    .timeout(10000)
                    .get();

            Elements articleLinks = doc.select(source.getArticleListSelector());
            found = articleLinks.size();
            logger.info("Found " + found + " potential articles");

            int count = 0;
            for (Element link : articleLinks) {
                if (count >= source.getMaxArticlesPerRun()) break;

                String articleUrl = link.absUrl("href");

                // Check if URL matches pattern (if specified)
                if (source.getArticleUrlPattern() != null &&
                    !articleUrl.contains(source.getArticleUrlPattern())) {
                    continue;
                }

                if (!articleUrl.isEmpty() && !articleRepository.existsBySourceUrl(articleUrl)) {
                    Article article = scrapeArticle(articleUrl);
                    if (article != null && article.getContent().length() > 200) {
                        article.setCategory(source.getCategory());
                        articleRepository.save(article);
                        saved++;
                        count++;
                        logger.info("Saved article: " + article.getTitle());
                    }
                } else {
                    skipped++;
                }

                Thread.sleep(3000); // 3 seconds between articles
            }

            // Update source statistics
            source.setLastScrapedAt(LocalDateTime.now());
            source.setTotalArticlesScraped(source.getTotalArticlesScraped() + saved);

            // Calculate success rate
            int totalAttempts = found;
            if (totalAttempts > 0) {
                source.setSuccessRate((double) saved / totalAttempts * 100);
            }
            sourceRepository.save(source);

            // Update log
            log.setStatus("SUCCESS");
            log.setArticlesFound(found);
            log.setArticlesSaved(saved);
            log.setArticlesSkipped(skipped);

        } catch (Exception e) {
            logger.severe("Error scraping source " + source.getName() + ": " + e.getMessage());
            log.setStatus("FAILED");
            log.setErrorMessage(e.getMessage());
            log.setArticlesFound(found);
            log.setArticlesSaved(saved);
            log.setArticlesSkipped(skipped);
        }

        long endTime = System.currentTimeMillis();
        log.setExecutionTimeSeconds((endTime - startTime) / 1000);
        return logRepository.save(log);
    }

    /**
     * Scrape individual article (reusing existing logic)
     */
    private Article scrapeArticle(String url) {
        try {
            logger.info("Scraping article: " + url);

            Document doc = Jsoup.connect(url)
                    .userAgent(USER_AGENT)
                    .timeout(10000)
                    .get();

            Article article = new Article();

            // Extract title
            String title = extractTitle(doc);
            article.setTitle(title);

            // Extract content
            StringBuilder content = new StringBuilder();
            Elements paragraphs = doc.select("article p, .article-content p, .post-content p, .entry-content p");

            if (paragraphs.isEmpty()) {
                paragraphs = doc.select("p");
            }

            for (Element p : paragraphs) {
                String text = p.text();
                if (text.length() > 50) {
                    content.append(text).append("\n\n");
                }
            }

            if (content.length() == 0) {
                logger.warning("No content extracted from: " + url);
                return null;
            }

            article.setContent(content.toString().trim());

            // Extract summary
            Element metaDesc = doc.select("meta[name=description]").first();
            if (metaDesc != null) {
                article.setSummary(metaDesc.attr("content"));
            } else {
                String summaryText = content.toString().trim();
                article.setSummary(summaryText.substring(0, Math.min(200, summaryText.length())) + "...");
            }

            // Extract image
            Element ogImage = doc.select("meta[property=og:image]").first();
            if (ogImage != null) {
                article.setImageUrl(ogImage.attr("content"));
            } else {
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
                Element author = doc.select(".author-name, .author, [rel=author]").first();
                if (author != null) {
                    article.setAuthor(author.text());
                }
            }

            // Set metadata
            article.setSourceUrl(url);
            article.setScrapedAt(LocalDateTime.now());
            article.setIsPublished(false);
            article.setReadTimeMinutes(calculateReadTime(content.toString()));

            return article;

        } catch (Exception e) {
            logger.warning("Error scraping article " + url + ": " + e.getMessage());
            return null;
        }
    }

    private String extractTitle(Document doc) {
        Element h1 = doc.select("h1").first();
        if (h1 != null && !h1.text().isEmpty()) {
            return h1.text();
        }

        Element ogTitle = doc.select("meta[property=og:title]").first();
        if (ogTitle != null && !ogTitle.attr("content").isEmpty()) {
            return ogTitle.attr("content");
        }

        return doc.title();
    }

    private Integer calculateReadTime(String content) {
        int wordCount = content.split("\\s+").length;
        return Math.max(1, wordCount / 200);
    }
}
