import React, { useEffect, useState } from 'react';
import {
  Typography,
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Chip,
  TextField,
  Pagination,
  CircularProgress,
  Alert,
  Button,
} from '@mui/material';
import { articleApi, Article } from '../../services/articleApi';

const ArticleList: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [showFeatured, setShowFeatured] = useState(false);

  useEffect(() => {
    fetchArticles();
  }, [page, showFeatured]);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      setError(null);

      let response;
      if (showFeatured) {
        response = await articleApi.getFeatured(page, 12);
      } else if (searchKeyword) {
        response = await articleApi.search(searchKeyword, page, 12);
      } else {
        response = await articleApi.getAll(page, 12);
      }

      setArticles(response.content);
      setTotalPages(response.totalPages);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch articles');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setPage(0);
    setShowFeatured(false);
    fetchArticles();
  };

  const handlePageChange = (_event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value - 1);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Fitness Articles
      </Typography>

      <Paper sx={{ p: 3, mt: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={8}>
            <TextField
              fullWidth
              label="Search articles"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <Button
              fullWidth
              variant={showFeatured ? 'contained' : 'outlined'}
              onClick={() => {
                setShowFeatured(!showFeatured);
                setPage(0);
              }}
            >
              {showFeatured ? 'Show All' : 'Show Featured'}
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Grid container spacing={3}>
            {articles.map((article) => (
              <Grid item xs={12} md={6} key={article.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  {article.imageUrl && (
                    <CardMedia
                      component="img"
                      height="200"
                      image={article.imageUrl}
                      alt={article.title}
                    />
                  )}
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ mb: 2 }}>
                      <Chip
                        label={article.categoryName}
                        color="primary"
                        size="small"
                        sx={{ mr: 1 }}
                      />
                      {article.isFeatured && (
                        <Chip
                          label="Featured"
                          color="secondary"
                          size="small"
                        />
                      )}
                    </Box>

                    <Typography variant="h6" component="h2" gutterBottom>
                      {article.title}
                    </Typography>

                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {article.summary || article.content.substring(0, 150)}...
                    </Typography>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                      <Typography variant="caption" color="text.secondary">
                        By {article.author || 'Anonymous'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {article.readingTimeMinutes} min read
                      </Typography>
                    </Box>

                    <Box sx={{ mt: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        {formatDate(article.publishedAt || article.createdAt)}
                      </Typography>
                    </Box>

                    {article.tags.length > 0 && (
                      <Box sx={{ mt: 2 }}>
                        {article.tags.slice(0, 3).map((tag) => (
                          <Chip
                            key={tag}
                            label={tag}
                            size="small"
                            variant="outlined"
                            sx={{ mr: 0.5, mb: 0.5 }}
                          />
                        ))}
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {articles.length === 0 && !loading && (
            <Paper sx={{ p: 3, textAlign: 'center' }}>
              <Typography color="text.secondary">
                No articles found. Try adjusting your search criteria.
              </Typography>
            </Paper>
          )}

          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={totalPages}
                page={page + 1}
                onChange={handlePageChange}
                color="primary"
              />
            </Box>
          )}
        </>
      )}
    </Box>
  );
};

export default ArticleList;
