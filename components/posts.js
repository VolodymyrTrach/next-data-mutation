'use client';
import { formatDate } from '@/lib/format';
import LikeButton from './like-icon';
import { togglePostLikeStatus } from '@/actions/posts';
import { useOptimistic } from 'react';
import Image from 'next/image';

function imageLoader(config) {
  const urlStart = config.src.split('upload/')[0];
  const urlEnd = config.src.split('upload/')[1];
  const transformations = `w_200,q_${config.quality || 75}`;
  config.src = `${urlStart}upload/${transformations}/${urlEnd}`;
  return config.src;
}

function Post({ post, action }) {
  return (
    <article className="post">
      <div className="post-image">
        <Image src={post.image} loader={imageLoader} sizes="(max-width: 600px) 100vw, 8rem" fill alt={post.title} />
      </div>
      <div className="post-content">
        <header>
          <div>
            <h2>{post.title}</h2>
            <p>
              Shared by {post.userFirstName} on{' '}
              <time dateTime={post.createdAt}>
                {formatDate(post.createdAt)}
              </time>
            </p>
          </div>
          <div>
            <form action={action.bind(null, post.id)} className={post.isLiked ? 'liked' : ''}>
              <LikeButton />
            </form>
          </div>
        </header>
        <p>{post.content}</p>
      </div>
    </article>
  );
}

export default function Posts({ posts }) {
  const [optimisticPosts, setOptimisticPosts] = useOptimistic(posts, (prevPosts, postId) => {
    const postIdx = prevPosts.findIndex((p) => p.id === postId);
    if (postIdx === -1) {
      return prevPosts;
    }
    const updatedPost = {...prevPosts[postIdx]};
    updatedPost.likes = likes => updatedPost.isLiked ? likes - 1 : likes + 1;
    updatedPost.isLiked = !updatedPost.isLiked;
    const updatedPosts = [...prevPosts];
    updatedPosts[postIdx] = updatedPost;
    return updatedPosts;
  });

  if (!optimisticPosts || optimisticPosts.length === 0) {
    return <p>There are no posts yet. Maybe start sharing some?</p>;
  }

  async function handleLikeToggle(postId) {
    setOptimisticPosts(postId);
    await togglePostLikeStatus(postId);
  }

  return (
    <ul className="posts">
      {optimisticPosts.map((post) => (
        <li key={post.id}>
          <Post post={post} action={handleLikeToggle} />
        </li>
      ))}
    </ul>
  );
}
