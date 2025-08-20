
'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { v4 as uuidv4 } from 'uuid';
import {
  Film,
  Plus,
  Upload,
  Save,
  Play,
  Pause,
  Scissors,
  Trash2,
  Settings,
  Image as ImageIcon,
  Music,
  User,
  Stars,
  Shuffle,
  Sticker,
  Download,
  LogIn,
  LogOut,
  Loader2,
  AlertTriangle,
} from 'lucide-react';

// Firebase (v9 modular SDK)
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut,
  type Auth,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
  type Firestore,
} from 'firebase/firestore';
import {
  getStorage,
  ref as storageRef,
  uploadBytesResumable,
  getDownloadURL,
  listAll,
  type FirebaseStorage,
} from 'firebase/storage';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;

const firebaseInitialized = !!firebaseConfig.apiKey;

if (firebaseInitialized) {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
}

// ---------- Utility components ----------
const Button = ({ icon: Icon, children, className = '', ...rest }: any) => (
  <button
    className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm shadow-sm border border-zinc-700/50 bg-zinc-800 hover:bg-zinc-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    {...rest}
  >
    {Icon ? <Icon size={16} /> : null}
    {children}
  </button>
);

const Pill = ({ children }: { children: React.ReactNode }) => (
  <span className="text-[10px] uppercase tracking-wide bg-zinc-700/60 px-2 py-0.5 rounded-full">
    {children}
  </span>
);

function FirebaseNotConfigured() {
    return (
        <div className="w-full h-full flex flex-col items-center justify-center text-center bg-zinc-900 text-zinc-100 p-4">
            <AlertTriangle className="w-16 h-16 text-yellow-500 mb-4" />
            <h2 className="text-2xl font-bold mb-2">Firebase Not Configured</h2>
            <p className="max-w-md text-zinc-400">
                Your Firebase environment variables are missing. Please add your Firebase project configuration to a 
                <code className="bg-zinc-800 text-yellow-400 p-1 rounded mx-1 font-mono text-sm">.env</code> 
                file to continue.
            </p>
        </div>
    )
}

// ---------- Main Editor ----------
export default function FirebaseVideoEditor({
  projectId: initialProjectId,
}: {
  projectId: string;
}) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('media');
  const [projectId, setProjectId] = useState(initialProjectId || uuidv4());
  const [projectTitle, setProjectTitle] = useState('Untitled Project');
  const [media, setMedia] = useState<any[]>([]); // media library from Storage
  const [clips, setClips] = useState<any[]>([]); // timeline clips
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const timelineContainerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  // ---------- Auth ----------
  useEffect(() => {
    if (!auth) {
        setLoading(false);
        return;
    }
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
      if (u) {
        loadProject(projectId, u.uid);
        refreshLibrary(projectId, u.uid);
      } else {
        setClips([]);
        setMedia([]);
        setProjectTitle('Untitled Project');
      }
    });
    return () => unsub();
  }, [projectId]);

  const login = async () => {
    try {
        if (!auth) return;
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };
  const logout = async () => auth && signOut(auth);

  // ---------- Storage: Library ----------
  const libraryPath = (pid: string, uid: string) =>
    `users/${uid}/projects/${pid}/library`;

  async function refreshLibrary(pid: string, uid: string) {
    if (!uid || !storage) return;
    const base = storageRef(storage, libraryPath(pid, uid));
    try {
      const res = await listAll(base);
      const files = await Promise.all(
        res.items.map(async (item) => {
          const url = await await getDownloadURL(item);
          const type = (await getMimeType(item.name)) || 'video';
          return {
            name: item.name,
            fullPath: item.fullPath,
            url,
            type,
            id: uuidv4(),
          };
        })
      );
      setMedia(files);
    } catch (e) {
      console.error('listAll error', e);
    }
  }

  async function getMimeType(fileName: string) {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (['mp4', 'webm', 'mov'].includes(ext || '')) return 'video';
    if (['mp3', 'wav', 'ogg'].includes(ext || '')) return 'audio';
    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext || '')) return 'image';
    return null;
  }

  // ---------- Upload ----------
  async function handleUpload(files: FileList | null) {
    if (!user || !files || !storage) {
      alert('Please sign in to upload files.');
      return;
    }
    setIsUploading(true);
    const uploadPromises = Array.from(files).map((file) => {
      const id = `${Date.now()}_${file.name}`;
      const ref = storageRef(
        storage!,
        `${libraryPath(projectId, user.uid)}/${id}`
      );
      const task = uploadBytesResumable(ref, file);
      return new Promise((resolve, reject) => {
        task.on(
          'state_changed',
          undefined,
          (err) => reject(err),
          () => resolve(task.snapshot.ref)
        );
      });
    });

    try {
      await Promise.all(uploadPromises);
      await refreshLibrary(projectId, user.uid);
    } catch (err) {
      console.error('Upload failed:', err);
      alert('An error occurred during upload.');
    } finally {
      setIsUploading(false);
    }
  }

  // ---------- Project Save/Load ----------
  async function saveProject() {
    if (!user || !db) {
      alert('Please sign in to save your project.');
      return;
    }
    setIsSaving(true);
    try {
      const docRef = doc(db, 'projects', `${user.uid}_${projectId}`);
      await setDoc(docRef, {
        projectId,
        owner: user.uid,
        title: projectTitle,
        clips,
        updatedAt: serverTimestamp(),
      });
      alert('Project saved successfully!');
    } catch (err) {
      console.error('Save failed:', err);
      alert('Failed to save project.');
    } finally {
      setIsSaving(false);
    }
  }

  async function loadProject(pid: string, uid: string) {
    if (!uid || !db) return;
    const docRef = doc(db, 'projects', `${uid}_${pid}`);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data();
      setProjectTitle(data.title || 'Untitled Project');
      setClips(Array.isArray(data.clips) ? data.clips : []);
    } else {
      setProjectTitle('Untitled Project');
      setClips([]);
    }
  }

  // ---------- Timeline helpers ----------
  function addClipFromMedia(item: any) {
    const newClip = {
      id: uuidv4(),
      mediaId: item.id,
      url: item.url,
      name: item.name,
      type: item.type,
      start: 0,
      end: 10, // Default 10s duration
      trimStart: 0,
      trimEnd: 10,
    };
    setClips((prev) => [...prev, newClip]);
  }

  function removeClip(id: string) {
    setClips((prev) => prev.filter((c) => c.id !== id));
    if (selectedClipId === id) setSelectedClipId(null);
  }

  function moveClip(dragId: string, overId: string) {
    if (dragId === overId) return;
    setClips((prev) => {
      const a = [...prev];
      const from = a.findIndex((c) => c.id === dragId);
      const to = a.findIndex((c) => c.id === overId);
      if (from === -1 || to === -1) return a;
      const [x] = a.splice(from, 1);
      a.splice(to, 0, x);
      return a;
    });
  }

  const selectedClip = useMemo(
    () => clips.find((c) => c.id === selectedClipId) || null,
    [clips, selectedClipId]
  );

  // ---------- Preview logic ----------
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !selectedClip) return;

    const handleMetadata = () => {
      const duration = v.duration;
      if (isFinite(duration)) {
        v.currentTime = selectedClip.trimStart;
        setClips((prev) =>
          prev.map((c) =>
            c.id === selectedClipId
              ? {
                  ...c,
                  duration: duration,
                  trimEnd: Math.min(c.trimEnd, duration),
                }
              : c
          )
        );
      }
    };

    v.addEventListener('loadedmetadata', handleMetadata);
    return () => v.removeEventListener('loadedmetadata', handleMetadata);
  }, [selectedClip?.id, selectedClip?.url]);

  const playPause = () => {
    const v = videoRef.current;
    if (!v || !selectedClip) return;
    if (v.paused) {
      v.play();
    } else {
      v.pause();
    }
  };

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !selectedClip) return;

    const timeUpdate = () => {
        if(v.currentTime >= selectedClip.trimEnd) {
            v.pause();
            v.currentTime = selectedClip.trimStart;
        }
        setCurrentTime(v.currentTime)
    };
    const onPause = () => setIsPlaying(false);
    const onPlay = () => setIsPlaying(true);

    v.addEventListener('timeupdate', timeUpdate);
    v.addEventListener('pause', onPause);
    v.addEventListener('play', onPlay);
    return () => {
      v.removeEventListener('timeupdate', timeUpdate);
      v.removeEventListener('pause', onPause);
      v.removeEventListener('play', onPlay);
    };
  }, [selectedClip]);


  // ---------- Export JSON ----------
  function exportJSON() {
    const blob = new Blob(
      [JSON.stringify({ title: projectTitle, clips }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectTitle.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!firebaseInitialized) {
      return <FirebaseNotConfigured />;
  }

  // ---------- UI ----------
  return (
    <div className="h-screen w-full bg-zinc-900 text-zinc-100 flex flex-col font-sans">
      {/* Top bar */}
      <header className="border-b border-zinc-800 px-4 py-2 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <Film size={18} />
          <input
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            className="bg-transparent outline-none text-sm border border-zinc-700 rounded-lg px-2 py-1 w-48"
            disabled={!user}
          />
          <Pill>ID: {projectId.slice(0, 8)}</Pill>
        </div>
        <div className="flex items-center gap-2">
          {loading ? (
            <Button disabled icon={Loader2} className="animate-spin">
              Authenticating...
            </Button>
          ) : user ? (
            <>
              <Button icon={Save} onClick={saveProject} disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Project'}
              </Button>
              <Button icon={Download} onClick={exportJSON}>
                Export JSON
              </Button>
              <div className="flex items-center gap-2 text-xs border-l border-zinc-700 pl-2">
                <User size={16} />
                <span className="truncate max-w-28">
                  {user.displayName || user.email}
                </span>
                <Button icon={LogOut} onClick={logout} className="!p-2" />
              </div>
            </>
          ) : (
            <Button icon={LogIn} onClick={login}>
              Sign in with Google
            </Button>
          )}
        </div>
      </header>

      <main className="grid grid-cols-12 gap-3 p-3 flex-1 overflow-hidden">
        {/* Left: Library & tools */}
        <aside className="col-span-2 bg-zinc-800/50 border border-zinc-800 rounded-lg p-2 flex flex-col">
          <div className="grid grid-cols-3 gap-1 text-[11px] shrink-0">
            {[
              { k: 'media', label: 'Media', icon: ImageIcon },
              { k: 'audio', label: 'Audio', icon: Music },
              { k: 'titles', label: 'Titles', icon: User },
              { k: 'effects', label: 'Effects', icon: Stars },
              { k: 'transitions', label: 'Transitions', icon: Shuffle },
              { k: 'stickers', label: 'Stickers', icon: Sticker },
            ].map(({ k, label, icon: I }) => (
              <button
                key={k}
                onClick={() => setActiveTab(k)}
                className={`flex flex-col items-center justify-center gap-1 rounded-md border p-2 ${
                  activeTab === k
                    ? 'bg-zinc-700/60 border-zinc-600'
                    : 'bg-zinc-800 border-zinc-700/50 hover:bg-zinc-700/80'
                }`}
              >
                <I size={14} /> <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="mt-2 shrink-0">
            <label
              htmlFor="file-upload"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleUpload(e.dataTransfer.files);
              }}
              className="border border-dashed border-zinc-700 rounded-lg p-3 text-center text-xs bg-zinc-800/60 block cursor-pointer hover:border-zinc-500"
            >
              <div className="flex items-center justify-center gap-2">
                <Upload size={14} />{' '}
                {isUploading ? 'Uploading...' : 'Drop files or click'}
              </div>
              <input
                id="file-upload"
                type="file"
                multiple
                onChange={(e) => handleUpload(e.target.files)}
                className="hidden"
                disabled={isUploading || !user}
              />
            </label>
          </div>

          <div className="mt-3 space-y-2 flex-1 overflow-y-auto pr-1">
            {media.length === 0 ? (
              <div className="text-xs text-zinc-400 p-2 text-center">
                {user
                  ? 'No media yet. Upload files to begin.'
                  : 'Sign in to upload and view media.'}
              </div>
            ) : (
              media.map((m) => (
                <div
                  key={m.id}
                  draggable
                  onDragStart={(e) =>
                    e.dataTransfer.setData('application/json', JSON.stringify(m))
                  }
                  onDoubleClick={() => addClipFromMedia(m)}
                  className="flex items-center gap-2 p-2 rounded-lg border border-zinc-800 bg-zinc-800/70 hover:bg-zinc-700 cursor-grab active:cursor-grabbing"
                >
                  <ImageIcon size={14} />
                  <div className="text-xs truncate" title={m.name}>
                    {m.name}
                  </div>
                  <button
                    onClick={() => addClipFromMedia(m)}
                    className="ml-auto text-[11px] px-2 py-0.5 rounded-md bg-zinc-700 hover:bg-zinc-600 shrink-0"
                  >
                    Add
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Center: Preview & timeline */}
        <section className="col-span-7 flex flex-col gap-3">
          <div className="rounded-lg border border-zinc-800 overflow-hidden bg-black aspect-video flex items-center justify-center relative">
            {selectedClip ? (
              <video
                ref={videoRef}
                className="w-full h-full object-contain"
                src={selectedClip.url}
                key={selectedClip.id}
              />
            ) : (
              <div className="text-sm text-zinc-400">
                Add a clip to the timeline to preview
              </div>
            )}
            <div className="absolute bottom-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
              {currentTime.toFixed(2)}s /{' '}
              {videoRef.current?.duration
                ? videoRef.current.duration.toFixed(2)
                : '0.00'}
              s
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button icon={isPlaying ? Pause : Play} onClick={playPause}>
              {isPlaying ? 'Pause' : 'Play'}
            </Button>
            <Button
              icon={Scissors}
              onClick={() => alert('Trim by dragging clip handles.')}
            >
              Trim
            </Button>
            <Button
              icon={Settings}
              onClick={() => alert('Settings coming soon.')}
            >
              Settings
            </Button>
          </div>

          <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-2 flex-1 flex flex-col">
            <div className="text-[11px] mb-1 text-zinc-400 shrink-0">
              Timeline (Drag from Library or reorder clips)
            </div>
            <div
              ref={timelineContainerRef}
              className="min-h-[140px] rounded-lg bg-zinc-800 border border-zinc-700 p-2 overflow-x-auto flex-1"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                try {
                  const item = JSON.parse(
                    e.dataTransfer.getData('application/json')
                  );
                  if (item.url) addClipFromMedia(item);
                } catch (e) {
                  console.error('Drop error', e);
                }
              }}
            >
              <div className="flex items-stretch gap-2 h-full">
                {clips.map((clip) => (
                  <ClipCard
                    key={clip.id}
                    clip={clip}
                    selected={clip.id === selectedClipId}
                    onSelect={() => setSelectedClipId(clip.id)}
                    onRemove={() => removeClip(clip.id)}
                    onDragSwap={(overId) => moveClip(clip.id, overId)}
                    onChange={(patch) =>
                      setClips((prev) =>
                        prev.map((c) =>
                          c.id === clip.id ? { ...c, ...patch } : c
                        )
                      )
                    }
                  />
                ))}
                {clips.length === 0 && (
                  <div className="w-full h-full flex items-center justify-center text-xs text-zinc-500">
                    Drag media here to start building your timeline.
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Right: Inspector */}
        <aside className="col-span-3 bg-zinc-800/50 border border-zinc-800 rounded-lg p-3 space-y-3 overflow-y-auto">
          <div className="flex items-center justify-between">
            <div className="text-sm font-medium">Inspector</div>
            {selectedClip ? (
              <Pill>Clip Inspector</Pill>
            ) : (
              <Pill>Project Inspector</Pill>
            )}
          </div>
          {!selectedClip ? (
            <div className="text-xs space-y-2">
              <div>
                <div className="text-zinc-400 mb-1">Project Title</div>
                <input
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1"
                  disabled={!user}
                />
              </div>
            </div>
          ) : (
            <div className="text-xs space-y-3">
              <div>
                <div className="text-zinc-400 mb-1">Clip Name</div>
                <input
                  value={selectedClip.name}
                  onChange={(e) =>
                    setClips((prev) =>
                      prev.map((c) =>
                        c.id === selectedClip.id
                          ? { ...c, name: e.target.value }
                          : c
                      )
                    )
                  }
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1"
                />
              </div>
              <div>
                <div className="text-zinc-400 mb-1">
                  Trim Start ({selectedClip.trimStart.toFixed(2)}s)
                </div>
                <input
                  type="range"
                  min={0}
                  max={selectedClip.duration || 10}
                  step={0.1}
                  value={selectedClip.trimStart}
                  onChange={(e) => {
                    const newStart = parseFloat(e.target.value);
                    if (newStart < selectedClip.trimEnd) {
                      setClips((prev) =>
                        prev.map((c) =>
                          c.id === selectedClip.id
                            ? { ...c, trimStart: newStart }
                            : c
                        )
                      );
                      if (videoRef.current)
                        videoRef.current.currentTime = newStart;
                    }
                  }}
                  className="w-full"
                />
              </div>
              <div>
                <div className="text-zinc-400 mb-1">
                  Trim End ({selectedClip.trimEnd.toFixed(2)}s)
                </div>
                <input
                  type="range"
                  min={selectedClip.trimStart}
                  max={selectedClip.duration || 10}
                  step={0.1}
                  value={selectedClip.trimEnd}
                  onChange={(e) => {
                    const newEnd = parseFloat(e.target.value);
                    if (newEnd > selectedClip.trimStart) {
                      setClips((prev) =>
                        prev.map((c) =>
                          c.id === selectedClip.id ? { ...c, trimEnd: newEnd } : c
                        )
                      );
                    }
                  }}
                  className="w-full"
                />
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-zinc-700/50">
                <Button
                  icon={Trash2}
                  onClick={() => removeClip(selectedClip.id)}
                  className="bg-red-900/50 hover:bg-red-800/70 border-red-500/20 w-full"
                >
                  Delete Clip
                </Button>
              </div>
            </div>
          )}
        </aside>
      </main>

      <footer className="px-4 py-2 text-[10px] text-zinc-500 border-t border-zinc-800 shrink-0">
        Tips: Double-click a library item to add it to the timeline. Drag to
        reorder clips. Save stores metadata to Firestore; files live in
        Storage. Export JSON for rendering later.
      </footer>
    </div>
  );
}

function ClipCard({ clip, onSelect, selected, onRemove, onDragSwap, onChange }: any) {
  return (
    <div
      draggable
      onDragStart={(e) => e.dataTransfer.setData('text/plain', clip.id)}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
      }}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const dragId = e.dataTransfer.getData('text/plain');
        if (dragId && dragId !== clip.id) onDragSwap(dragId);
      }}
      onClick={onSelect}
      className={`min-w-[150px] w-48 flex-shrink-0 select-none rounded-lg border p-2 flex flex-col gap-2 bg-zinc-700/40 cursor-pointer ${
        selected ? 'border-blue-400 ring-2 ring-blue-500/50' : 'border-zinc-600'
      }`}
    >
      <div className="flex items-center gap-2">
        <ImageIcon size={14} className="text-zinc-300" />
        <div className="text-xs truncate" title={clip.name}>
          {clip.name}
        </div>
        <button
          className="ml-auto text-[11px] p-1 rounded-md bg-red-900/60 hover:bg-red-800/80"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
        >
          <Trash2 size={12} />
        </button>
      </div>
      <div className="h-16 rounded bg-zinc-900 border border-zinc-600 flex items-center justify-center text-[10px] text-zinc-400 overflow-hidden">
        {clip.type === 'image' ? (
          <img alt={clip.name} src={clip.url} className="w-full h-full object-cover" />
        ) : (
          <Film size={24} />
        )}
      </div>
    </div>
  );
}

    