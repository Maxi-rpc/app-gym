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
        <div className="relative p-6 bg-white z-1 dark:bg-gray-900 sm:p-0">
            <div className="relative flex flex-col justify-center w-full min-h-screen lg:flex-row dark:bg-gray-900 sm:p-0">
                {children}
                {visibleBanners.length > 0 && (
                    <div className="grid h-64 w-full items-center bg-brand-950 dark:bg-white/5 lg:h-screen lg:w-1/2">
                        <div className="relative z-1 flex h-[90%] w-[90%] items-center justify-center justify-self-center">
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
                <div className="fixed z-50 hidden bottom-6 right-6 sm:block">
                    <ThemeTogglerTwo />
                </div>
            </div>
        </div>
    );
}
