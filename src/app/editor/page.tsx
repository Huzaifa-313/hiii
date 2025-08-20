'use client';

import FirebaseVideoEditor from '@/components/editor/firebase-video-editor';

export default function EditorPage() {
  return (
    <div className="h-full w-full">
      <FirebaseVideoEditor projectId="default-project" />
    </div>
  );
}
