'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { useListDrawer } from '@payloadcms/ui';

/**
 * MediaPickerView — Minimal reproduction of the useListDrawer remount bug.
 *
 * BUG: When this component is rendered on a custom view tab (not the default
 * edit tab), opening the media ListDrawer triggers a server action that causes
 * Next.js to refresh the RSC tree. For Upload collections (media), the RSC
 * payload diff is large enough that React loses component identity for the
 * custom view tab, remounting this component and destroying all state —
 * including the open drawer.
 *
 * EXPECTED: The drawer opens and stays open, allowing the user to select media.
 * ACTUAL: The drawer briefly flashes then disappears as the component remounts.
 *
 * The bug is sporadic because it depends on Next.js's RSC client-side cache.
 * When the cache is warm (identical payload), React reconciles cleanly.
 * When the cache is cold/stale, the fresh payload differs enough to cause remount.
 *
 * STEPS TO REPRODUCE:
 * 1. Create a Page document and save it
 * 2. Upload at least one image to the Media collection
 * 3. Click the "Media Picker" custom view tab
 * 4. Click "Select Image" — observe the drawer opens then the component remounts
 * 5. Check the render count — it resets to 1 (proving full remount)
 */
const MediaPickerView = () => {
	const [imageId, setImageId] = useState('');
	const [imageUrl, setImageUrl] = useState('');
	const renderCountRef = useRef(0);

	renderCountRef.current += 1;

	const [MediaDrawer, , { openDrawer }] = useListDrawer({
		collectionSlugs: ['media'],
	});

	const handleSelect = useCallback(
		({
			doc,
			docID,
		}: {
			collectionSlug: unknown;
			doc: unknown;
			docID: string;
		}) => {
			const mediaDoc = doc as { id: string; url?: string } | null;

			if (mediaDoc) {
				setImageId(docID || mediaDoc.id);
				setImageUrl(mediaDoc.url ?? '');
			}
		},
		[]
	);

	useEffect(() => {
		console.log('[MediaPickerView] mounted — render count reset');

		return () => {
			console.log('[MediaPickerView] UNMOUNTED — state destroyed');
		};
	}, []);

	return (
		<div style={{ padding: 40 }}>
			<h2>useListDrawer Remount Bug Reproduction</h2>
			<p>
				<strong>Render count:</strong> {renderCountRef.current} (resets to
				1 on remount)
			</p>
			<p>
				<strong>Selected image ID:</strong> {imageId || '(none)'}
			</p>

			{imageUrl && (
				<img
					src={imageUrl}
					alt=""
					style={{
						width: 200,
						height: 200,
						objectFit: 'cover',
						borderRadius: 8,
						marginBottom: 16,
					}}
				/>
			)}

			<div style={{ marginTop: 16 }}>
				<button
					type="button"
					onClick={openDrawer}
					style={{
						padding: '8px 16px',
						cursor: 'pointer',
						fontSize: 14,
					}}
				>
					Select Image (opens media ListDrawer)
				</button>
			</div>

			<div
				style={{
					marginTop: 24,
					padding: 16,
					background: '#fff3cd',
					borderRadius: 8,
					fontSize: 13,
					lineHeight: 1.6,
				}}
			>
				<strong>How to reproduce:</strong>
				<ol>
					<li>Save this Page first (if unsaved)</li>
					<li>Upload at least one image to the Media collection</li>
					<li>Click &quot;Select Image&quot; above</li>
					<li>
						Observe: the drawer briefly opens then the component
						remounts (render count resets, console shows unmount log)
					</li>
					<li>
						The bug is sporadic — try refreshing the page and
						clicking again if it works the first time
					</li>
				</ol>
			</div>

			<MediaDrawer onSelect={handleSelect} />
		</div>
	);
};

export { MediaPickerView };
export default MediaPickerView;
