import { useState } from 'react'
import {
  doc, updateDoc, arrayUnion, arrayRemove,
  collection, addDoc, query, orderBy,
  onSnapshot, serverTimestamp, increment,
} from 'firebase/firestore'
import { db } from '../../firebase/config'
import { useAuth } from '../../contexts/AuthContext'
import { FiHeart, FiMessageCircle, FiShare2, FiSend } from 'react-icons/fi'
import { FaHeart } from 'react-icons/fa'
import '../../styles/feed.css'

function timeAgo(ts) {
  if (!ts) return ''
  const now = Date.now()
  const date = ts.toDate ? ts.toDate() : new Date(ts)
  const diff = Math.floor((now - date.getTime()) / 1000)
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

export default function PostCard({ post }) {
  const { currentUser, userProfile } = useAuth()
  const [likes, setLikes] = useState(post.likes || [])
  const [sharing, setSharing] = useState(false)

  // Comments state
  const [showComments, setShowComments] = useState(false)
  const [comments, setComments] = useState([])
  const [commentText, setCommentText] = useState('')
  const [commentCount, setCommentCount] = useState(post.commentCount || 0)
  const [posting, setPosting] = useState(false)
  const [loaded, setLoaded] = useState(false)

  const liked = currentUser && likes.includes(currentUser.uid)
  const initials = (post.authorName || 'U').charAt(0).toUpperCase()

  async function toggleLike() {
    if (!currentUser) return
    const ref = doc(db, 'posts', post.id)
    if (liked) {
      await updateDoc(ref, { likes: arrayRemove(currentUser.uid) })
      setLikes((prev) => prev.filter((id) => id !== currentUser.uid))
    } else {
      await updateDoc(ref, { likes: arrayUnion(currentUser.uid) })
      setLikes((prev) => [...prev, currentUser.uid])
    }
  }

  function toggleComments() {
    if (!showComments && !loaded) {
      // Subscribe to comments in real time
      const q = query(
        collection(db, 'posts', post.id, 'comments'),
        orderBy('createdAt', 'asc')
      )
      onSnapshot(q, (snap) => {
        setComments(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
      })
      setLoaded(true)
    }
    setShowComments((prev) => !prev)
  }

  async function submitComment(e) {
    e.preventDefault()
    if (!commentText.trim() || !currentUser) return
    setPosting(true)
    try {
      await addDoc(collection(db, 'posts', post.id, 'comments'), {
        text: commentText.trim(),
        authorId: currentUser.uid,
        authorName: userProfile?.displayName || currentUser.displayName || 'Anonymous',
        authorPhoto: currentUser.photoURL || '',
        createdAt: serverTimestamp(),
      })
      // Increment comment count on the post
      await updateDoc(doc(db, 'posts', post.id), { commentCount: increment(1) })
      setCommentCount((prev) => prev + 1)
      setCommentText('')
    } catch (err) {
      console.error('Comment failed:', err)
    } finally {
      setPosting(false)
    }
  }

  async function handleShare() {
    setSharing(true)
    const text = `${post.authorName} on FlipFeed: "${post.content.slice(0, 80)}…"`
    try {
      if (navigator.share) {
        await navigator.share({ title: 'FlipFeed', text })
      } else {
        await navigator.clipboard.writeText(text)
        alert('Copied to clipboard!')
      }
    } catch (_) {}
    setSharing(false)
  }

  return (
    <div className="post-card">
      <div className="post-header">
        <div className="post-avatar">
          {post.authorPhoto ? <img src={post.authorPhoto} alt="avatar" /> : initials}
        </div>
        <div>
          <div className="post-author-name">{post.authorName || 'Anonymous'}</div>
          <div className="post-time">{timeAgo(post.createdAt)}</div>
        </div>
      </div>

      <div className="post-content">{post.content}</div>

      <div className="post-actions">
        <button className={`action-btn ${liked ? 'liked' : ''}`} onClick={toggleLike} title="Like">
          {liked ? <FaHeart size={16} /> : <FiHeart size={16} />}
          <span className="action-count">{likes.length}</span>
        </button>

        <button className="action-btn" onClick={toggleComments} title="Comments">
          <FiMessageCircle size={16} />
          <span className="action-count">{commentCount}</span>
        </button>

        <button className="action-btn" onClick={handleShare} disabled={sharing} title="Share">
          <FiShare2 size={16} />
          <span>Share</span>
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="comments-section">
          {comments.length === 0 && (
            <p className="no-comments">No comments yet. Be the first!</p>
          )}

          {comments.map((c) => {
            const cInitials = (c.authorName || 'U').charAt(0).toUpperCase()
            return (
              <div key={c.id} className="comment">
                <div className="comment-avatar">
                  {c.authorPhoto ? (
                    <img src={c.authorPhoto} alt="avatar" />
                  ) : (
                    cInitials
                  )}
                </div>
                <div className="comment-body">
                  <div className="comment-author">{c.authorName}</div>
                  <div className="comment-text">{c.text}</div>
                  <div className="comment-time">{timeAgo(c.createdAt)}</div>
                </div>
              </div>
            )
          })}

          <form className="comment-form" onSubmit={submitComment}>
            <input
              type="text"
              className="comment-input"
              placeholder="Write a comment…"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              maxLength={200}
            />
            <button className="comment-submit" type="submit" disabled={posting || !commentText.trim()}>
              <FiSend size={15} />
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
