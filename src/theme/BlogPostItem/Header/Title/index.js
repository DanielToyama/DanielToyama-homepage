import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import {useBlogPost} from '@docusaurus/plugin-content-blog/client';
import styles from './styles.module.css';

/*
 * swizzle 自 @docusaurus/theme-classic 的 BlogPostItem/Header/Title，跟到 3.10.2。
 * short: true（或 title 留空）的随笔没有标题：列表/标签页不渲染标题，
 * 文章详情页保留一个仅供读屏和 SEO 使用的视觉隐藏 h1（和 cubk.cn 的做法一致）。
 */
function isShortPost(metadata) {
  return metadata.frontMatter.short === true || metadata.frontMatter.title === '';
}

export default function BlogPostItemHeaderTitle({className}) {
  const {metadata, isBlogPostPage} = useBlogPost();
  const {permalink, title, description} = metadata;

  if (isShortPost(metadata)) {
    if (!isBlogPostPage) {
      return null;
    }
    return (
      <h1 className={clsx(styles.title, styles.srOnly, className)}>
        {description || title || '随笔'}
      </h1>
    );
  }

  const TitleHeading = isBlogPostPage ? 'h1' : 'h2';
  return (
    <TitleHeading className={clsx(styles.title, className)}>
      {isBlogPostPage ? title : <Link to={permalink}>{title}</Link>}
    </TitleHeading>
  );
}
