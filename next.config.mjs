/** @type {import('next').NextConfig} */
const nextConfig = {
    webpack: (config, { dev, isServer }) => {
        if (dev && !isServer) {
            config.watchOptions = {
                ...(config.watchOptions || {}),
                ignored: ['**/data/**', '**/uploads/**'],
            };
        }
        return config;
    },
};

export default nextConfig;
