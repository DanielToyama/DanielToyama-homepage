import React from 'react';
import clsx from 'clsx';

/*
 * swizzle 自 @docusaurus/theme-classic 的 BlogListPage，跟到 3.10.2。
 * 相对原版只改了列表内容的渲染方式：不再用 BlogLayout + BlogPostItems 把每篇正文都塞进列表，
 * 而是仿 cubk.cn/articles 渲染成「左日期 / 右标题、摘要、标签」的紧凑条目。
 * 列表数据直接取 items[].content.metadata；只有短随笔没写 description 时才渲染 MDX 正文兜底。
 * 升级 Docusaurus 时记得拿新版本的原文件对一遍 import 和 props 结构。
 */
import {BlogPostProvider} from '@docusaurus/plugin-content-blog/client';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {
  PageMetadata,
  HtmlClassNameProvider,
  ThemeClassNames,
} from '@docusaurus/theme-common';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import BlogListPaginator from '@theme/BlogListPaginator';
import SearchMetadata from '@theme/SearchMetadata';
import BlogListPageStructuredData from '@theme/BlogListPage/StructuredData';
import styles from './styles.module.css';

function BlogListPageMetadata({metadata}) {
  const {
    siteConfig: {title: siteTitle},
  } = useDocusaurusContext();
  const {blogDescription, blogTitle, permalink} = metadata;
  // 与 Docusaurus 默认逻辑一致：博客挂在根路径时用站点标题。
  const isBlogOnlyMode = permalink === '/';
  const title = isBlogOnlyMode ? siteTitle : blogTitle;
  return (
    <>
      <PageMetadata title={title} description={blogDescription} />
      <SearchMetadata tag="blog_posts_list" />
    </>
  );
}

function formatDate(date) {
  // 统一按 UTC 输出 YYYY-MM-DD，和文章 frontmatter 里写的日期保持一致。
  return new Date(date).toISOString().slice(0, 10);
}

// 不带标题的随笔：frontmatter 写 short: true（或者把 title 显式留空）。
function isShortPost(post) {
  return post.frontMatter.short === true || post.frontMatter.title === '';
}

function BlogShortRow({post, content: BlogPostContent}) {
  const hasSummary = Boolean(post.description);
  const hasTags = post.tags.length > 0;

  return (
    <article className={clsx(styles.post, styles.postShort)}>
      <time className={styles.date} dateTime={formatDate(post.date)}>
        {formatDate(post.date)}
      </time>

      <div className={styles.body}>
        {hasSummary ? (
          <p className={styles.excerpt}>{post.description}</p>
        ) : (
          <div className={styles.excerpt}>
            <BlogPostProvider content={BlogPostContent}>
              <BlogPostContent />
            </BlogPostProvider>
          </div>
        )}

        {hasTags && (
          <div className={styles.meta}>
            {post.tags.map((tag) => (
              <Link
                key={tag.permalink}
                to={tag.permalink}
                className={styles.tag}>
                #{tag.label}
              </Link>
            ))}
          </div>
        )}

        <div className={styles.actions}>
          <Link
            to={post.permalink}
            className={styles.more}
            aria-label={`查看随笔：${post.description || post.title}`}>
            查看
            <span className={styles.chevron} aria-hidden="true">
              ›
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}

function BlogPostRow({post}) {
  const hasSummary = Boolean(post.description);
  const hasTags = post.tags.length > 0;

  return (
    <article className={styles.post}>
      <time className={styles.date} dateTime={formatDate(post.date)}>
        {formatDate(post.date)}
      </time>

      <div className={styles.body}>
        <h2 className={styles.postTitle}>
          <Link to={post.permalink} className={styles.postTitleLink}>
            {post.title}
          </Link>
        </h2>

        {hasSummary && <p className={styles.summary}>{post.description}</p>}

        {hasTags && (
          <div className={styles.meta}>
            {post.tags.map((tag) => (
              <Link
                key={tag.permalink}
                to={tag.permalink}
                className={styles.tag}>
                #{tag.label}
              </Link>
            ))}
          </div>
        )}

        {!hasSummary && (
          <div className={styles.actions}>
            <Link
              to={post.permalink}
              className={styles.more}
              aria-label={`阅读全文：${post.title}`}>
              阅读全文
              <span className={styles.chevron} aria-hidden="true">
                ›
              </span>
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}

function BlogListPageContent({metadata, items}) {
  return (
    <Layout>
      <div className={styles.articles}>
        <h1 className={styles.title}>
          博客
          <span className={styles.count}>共 {metadata.totalCount} 篇</span>
        </h1>

        {items.length > 0 ? (
          <div className={styles.list}>
            {items.map(({content: BlogPostContent}) => {
              const post = BlogPostContent.metadata;
              return isShortPost(post) ? (
                <BlogShortRow
                  key={post.permalink}
                  post={post}
                  content={BlogPostContent}
                />
              ) : (
                <BlogPostRow key={post.permalink} post={post} />
              );
            })}
          </div>
        ) : (
          <p className={styles.empty}>还没有文章，敬请期待～</p>
        )}

        {(metadata.previousPage || metadata.nextPage) && (
          <BlogListPaginator metadata={metadata} />
        )}
      </div>
    </Layout>
  );
}

export default function BlogListPage(props) {
  return (
    <HtmlClassNameProvider
      className={clsx(
        ThemeClassNames.wrapper.blogPages,
        ThemeClassNames.page.blogListPage,
      )}>
      <BlogListPageMetadata {...props} />
      <BlogListPageStructuredData {...props} />
      <BlogListPageContent {...props} />
    </HtmlClassNameProvider>
  );
}
