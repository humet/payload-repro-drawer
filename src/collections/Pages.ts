import type { CollectionConfig } from 'payload';

/**
 * Pages collection with a custom view tab that uses useListDrawer.
 *
 * The "Media Picker" custom view tab demonstrates the bug:
 * useListDrawer with an Upload collection (media) causes the component
 * to remount when the drawer opens, destroying all React state.
 */
export const Pages: CollectionConfig = {
	slug: 'pages',
	admin: {
		useAsTitle: 'title',
		components: {
			views: {
				edit: {
					mediaPicker: {
						Component: '@/components/MediaPickerView#MediaPickerView',
						path: '/media-picker',
						tab: {
							label: 'Media Picker',
							href: '/media-picker',
						},
					},
				},
			},
		},
	},
	fields: [
		{
			name: 'title',
			type: 'text',
			required: true,
		},
	],
};
