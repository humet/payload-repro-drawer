import React from 'react';

export const metadata = {
	title: 'Payload Repro — useListDrawer Remount Bug',
};

const Layout = ({ children }: { children: React.ReactNode }) => (
	<html lang="en">
		<body>{children}</body>
	</html>
);

export default Layout;
