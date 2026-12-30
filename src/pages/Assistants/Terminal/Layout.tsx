import React, { useEffect, useState } from 'react';
import ThemeTogglerTwo from '../../../components/common/ThemeTogglerTwo';
import Carousel from '../../../components/ui/carousel/Carousel';

export type TerminalBrandImage = { id: string; name: string; url: string };
export type TerminalBrand = {
    gymName: string;
    logo: TerminalBrandImage | null;
    banners: TerminalBrandImage[];
};

export default function AuthLayout({
    children,
    banners,
}: {
    children: React.ReactNode;
    banners: TerminalBrandImage[];
}) {
    const [failed, setFailed] = useState<string[]>([]);
    useEffect(() => {
        if (!failed.length) return;
        const timer = window.setTimeout(() => setFailed([]), 300000);
        return () => window.clearTimeout(timer);
    }, [failed]);
    const visibleBanners = banners.filter(
        (banner) => !failed.includes(banner.url),
    );
    return (
        <div className="relative min-h-screen bg-white dark:bg-gray-900">
            <div className="relative flex min-h-screen w-full flex-col lg:flex-row">
                {children}
                {visibleBanners.length > 0 && (
                    <div className="flex w-full shrink-0 items-start justify-center bg-brand-950 px-2 py-4 dark:bg-white/5 lg:h-screen lg:w-1/2 lg:items-center lg:px-0 lg:py-0">
                        <div className="relative aspect-[4/5] w-full max-w-sm overflow-hidden lg:h-[90%] lg:w-[90%] lg:max-w-none lg:aspect-auto">
                            <Carousel
                                onImageError={(url) =>
                                    setFailed((current) => [...current, url])
                                }
                                slides={visibleBanners.map((banner) => ({
                                    src: banner.url,
                                    alt: banner.name,
                                }))}
                                autoplay
                            />
                        </div>
                    </div>
                )}
                <div className="fixed bottom-6 right-6 z-50 hidden sm:block">
                    <ThemeTogglerTwo />
                </div>
            </div>
        </div>
    );
}
