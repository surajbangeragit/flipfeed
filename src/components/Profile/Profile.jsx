import { useState, useEffect, useRef } from 'react'
import { collection, query, where, orderBy, getDocs, doc, updateDoc } from 'firebase/firestore'
import { updateProfile } from 'firebase/auth'
import { db } from '../../firebase/config'
import { useAuth } from '../../contexts/AuthContext'
import PostCard from '../Feed/PostCard'
import '../../styles/profile.css'

const CLOUDINARY_CLOUD_NAME = 'dtkccqi7q'
const CLOUDINARY_UPLOAD_PRESET = 'c1ndg9d9'

const LEVEL_NAMES = ['Newbie', 'Explorer', 'Vibe Setter', 'Influencer', 'Legend']

export default function Profile() {
  const { currentUser, userProfile, setUserProfile } = useAuth()
  const [posts, setPosts] = useState([])
  const [loadingPosts, setLoadingPosts] = useState(true)
  const [editingBio, setEditingBio] = useState(false)
  const [bio, setBio] = useState('')
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [photoURL, setPhotoURL] = useState('')
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (userProfile) {
      setBio(userProfile.bio || '')
      setPhotoURL(userProfile.photoURL || '')
    }
  }, [userProfile])

  useEffect(() => {
    if (!currentUser) return
    async function fetchPosts() {
      setLoadingPosts(true)
      const q = query(
        collection(db, 'posts'),
        where('authorId', '==', currentUser.uid),
        orderBy('createdAt', 'desc')
      )
      const snap = await getDocs(q)
      setPosts(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
      setLoadingPosts(false)
    }
    fetchPosts()
  }, [currentUser])

  async function handlePhotoChange(e) {
    const file = e.target.files[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return alert('Please select an image file.')
    if (file.size > 5 * 1024 * 1024) return alert('Image must be under 5MB.')

    setUploadingPhoto(true)
    try {
      // Upload to Cloudinary via unsigned upload preset
      const formData = new FormData()
      formData.append('file', file)
      formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET)
      formData.append('public_id', `avatars/${currentUser.uid}`)

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: 'POST', body: formData }
      )
      const data = await res.json()
      if (data.error) throw new Error(data.error.message)

      const url = data.secure_url

      // Update Firebase Auth profile
      await updateProfile(currentUser, { photoURL: url })

      // Update Firestore user doc
      const userRef = doc(db, 'users', currentUser.uid)
      await updateDoc(userRef, { photoURL: url })

      setPhotoURL(url)
      setUserProfile((prev) => ({ ...prev, photoURL: url }))
    } catch (err) {
      console.error('Photo upload failed:', err)
      alert('Upload failed. Please try again.')
    } finally {
      setUploadingPhoto(false)
    }
  }

  async function saveBio() {
    const userRef = doc(db, 'users', currentUser.uid)
    await updateDoc(userRef, { bio })
    setUserProfile((prev) => ({ ...prev, bio }))
    setEditingBio(false)
  }

  if (!userProfile) return null

  const level = Math.min(userProfile.level || 1, LEVEL_NAMES.length)
  const levelName = LEVEL_NAMES[level - 1]
  const initials = (userProfile.displayName || 'U').charAt(0).toUpperCase()

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="avatar-wrapper">
          {photoURL ? (
            <img className="avatar" src={photoURL} alt="avatar" />
          ) : (
            <div className="avatar-placeholder">{initials}</div>
          )}
          <button
            className="avatar-upload-btn"
            onClick={() => fileInputRef.current.click()}
            disabled={uploadingPhoto}
            title="Change profile picture"
          >
            {uploadingPhoto ? '⏳' : '📷'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handlePhotoChange}
          />
        </div>

        <div className="profile-name">{userProfile.displayName || 'Anonymous'}</div>
        <div className="profile-email">{userProfile.email}</div>

        <div className="level-badge">
          ⭐ Level {level} · {levelName} · {userProfile.xp || 0} XP
        </div>

        <div className="profile-stats">
          <div className="stat">
            <span className="stat-number">{posts.length}</span>
            <span className="stat-label">Posts</span>
          </div>
          <div className="stat">
            <span className="stat-number">{(userProfile.followers || []).length}</span>
            <span className="stat-label">Followers</span>
          </div>
          <div className="stat">
            <span className="stat-number">{(userProfile.following || []).length}</span>
            <span className="stat-label">Following</span>
          </div>
        </div>

        {editingBio ? (
          <div className="bio-edit">
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Write something about yourself…"
            />
            <div className="bio-edit-actions">
              <button className="btn-save" onClick={saveBio}>Save</button>
              <button className="btn-cancel" onClick={() => setEditingBio(false)}>Cancel</button>
            </div>
          </div>
        ) : (
          <>
            <p className="profile-bio">
              {userProfile.bio || 'No bio yet — tell the world about yourself!'}
            </p>
            <button className="btn-edit-profile" onClick={() => setEditingBio(true)}>
              ✏️ Edit Bio
            </button>
          </>
        )}
      </div>

      <div className="profile-posts-title">Your Posts</div>

      {loadingPosts ? (
        <p style={{ color: 'rgba(255,255,255,0.4)', textAlign: 'center' }}>Loading…</p>
      ) : posts.length === 0 ? (
        <div className="no-posts">
          <p style={{ fontSize: '2.5rem' }}>📭</p>
          <p>No posts yet. Share something on the feed!</p>
        </div>
      ) : (
        posts.map((post) => <PostCard key={post.id} post={post} />)
      )}
    </div>
  )
}
