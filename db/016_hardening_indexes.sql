-- Apply after 015. Back up first. Run outside a transaction; concurrent creation avoids blocking writes.
CREATE INDEX CONCURRENTLY IF NOT EXISTS products_live_updated_idx ON products(updated_at DESC, name) WHERE active=true AND deleted_at IS NULL;
CREATE INDEX CONCURRENTLY IF NOT EXISTS products_live_category_brand_idx ON products(category,brand,updated_at DESC) WHERE active=true AND deleted_at IS NULL;
CREATE INDEX CONCURRENTLY IF NOT EXISTS product_reviews_approved_rating_idx ON product_reviews(product_slug) INCLUDE (rating) WHERE state='approved';
