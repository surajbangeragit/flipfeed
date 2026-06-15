import { useState, useEffect } from 'react'
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  doc,
  updateDoc,
  increment,
} from 'firebase/firestore'
import { db } from '../../firebase/config'
import { useAuth } from '../../contexts/AuthContext'
import PostCard from './PostCard'
import '../../styles/feed.css'

const MAX_CHARS = 280

export default function Feed() {
  const { currentUser, userProfile } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [content, setContent] = useState('')
  const [posting, setPosting] = useState(false)

  // Real-time feed subscription
  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'))
    const unsub = onSnapshot(q, (snap) => {
      setPosts(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
      setLoading(false)
    })
    return unsub
  }, [])

  async function handlePost() {
    if (!content.trim() || !currentUser) return
    setPosting(true)
    try {
      await addDoc(collection(db, 'posts'), {
        content: content.trim(),
        authorId: currentUser.uid,
        authorName: userProfile?.displayName || currentUser.displayName || 'Anonymous',
        authorPhoto: currentUser.photoURL || '',
        likes: [],
        commentCount: 0,
        createdAt: serverTimestamp(),
      })
      // Award XP for posting
      const userRef = doc(db, 'users', currentUser.uid)
      await updateDoc(userRef, { xp: increment(10) })
      setContent('')
    } catch (err) {
      console.error('Post failed:', err)
    } finally {
      setPosting(false)
    }
  }

  const initials = (userProfile?.displayName || currentUser?.displayName || 'U')
    .charAt(0)
    .toUpperCase()

  return (
    <div className="feed-page">
      {/* Compose */}
      <div className="compose-box">
        <div className="compose-top">
          <div className="compose-avatar">
            {currentUser?.photoURL ? (
              <img
                src={currentUser.photoURL}
                alt="you"
                style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
              />
            ) : (
              initials
            )}
          </div>
          <textarea
            className="compose-input"
            placeholder="What's your vibe today? ✨"
            value={content}
            onChange={(e) => setContent(e.target.value.slice(0, MAX_CHARS))}
          />
        </div>
        <div className="compose-footer">
          <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.8rem', marginRight: 'auto' }}>
            {content.length}/{MAX_CHARS}
          </span>
          <button
            className="btn-post"
            onClick={handlePost}
            disabled={posting || !content.trim()}
          >
            {posting ? 'Posting…' : 'Flip It 🚀'}
          </button>
        </div>
      </div>

      {/* Feed */}
      {loading ? (
        <div className="feed-loading">Loading feed…</div>
      ) : posts.length === 0 ? (
        <div className="feed-empty">
          <p style={{ fontSize: '2.5rem' }}>🌀</p>
          <p>No posts yet. Be the first to flip something!</p>
        </div>
      ) : (
        posts.map((post) => <PostCard key={post.id} post={post} />)
      )}
    </div>
  )
}
