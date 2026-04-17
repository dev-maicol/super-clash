'use client';

import { PrimeReactContext } from 'primereact/api';
import React, { useContext, useEffect, useRef } from 'react';
import { LayoutContext } from './context/layoutcontext';
import type { LayoutConfig } from '@/types';

const STORAGE_KEY = 'superclash-layout';

export default function ThemeHydration() {
    const { layoutConfig, setLayoutConfig } = useContext(LayoutContext);
    const { changeTheme } = useContext(PrimeReactContext);
    const hydrated = useRef(false);
    const skipSave = useRef(true);

    useEffect(() => {
        if (hydrated.current) return;
        hydrated.current = true;
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw) as Partial<LayoutConfig>;
            if (parsed.theme && parsed.colorScheme) {
                changeTheme?.(layoutConfig.theme, parsed.theme, 'theme-css', () => {
                    setLayoutConfig((prev) => ({
                        ...prev,
                        theme: parsed.theme as string,
                        colorScheme: parsed.colorScheme as 'light' | 'dark',
                        scale: typeof parsed.scale === 'number' ? parsed.scale : prev.scale,
                        menuMode: (parsed.menuMode as LayoutConfig['menuMode']) ?? prev.menuMode,
                        inputStyle: (parsed.inputStyle as LayoutConfig['inputStyle']) ?? prev.inputStyle,
                        ripple: typeof parsed.ripple === 'boolean' ? parsed.ripple : prev.ripple
                    }));
                });
            }
        } catch {
            /* ignore */
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (skipSave.current) {
            skipSave.current = false;
            return;
        }
        const toSave: Partial<LayoutConfig> = {
            theme: layoutConfig.theme,
            colorScheme: layoutConfig.colorScheme,
            scale: layoutConfig.scale,
            menuMode: layoutConfig.menuMode,
            inputStyle: layoutConfig.inputStyle,
            ripple: layoutConfig.ripple
        };
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
        } catch {
            /* ignore */
        }
    }, [layoutConfig]);

    return null;
}
