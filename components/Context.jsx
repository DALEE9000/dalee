"use client"

import { useState, createContext } from "react";
import { usePathname } from "next/navigation";

const SplashContext = createContext();
const StargazerContext = createContext();
const LibraryContext = createContext();

function SplashProvider(props) {
    const path = usePathname();
    const [onSplash, setOnSplash] = useState(path === '/');
    const [isExiting, setIsExiting] = useState(false);

    function exitSplash() {
        if (isExiting) return;
        setIsExiting(true);
        setTimeout(() => {
            setOnSplash(false);
            setIsExiting(false);
        }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 230);
    }

    function offSplash() {
        setOnSplash(false);
    }

    const value = {
        onSplash,
        offSplash,
        exitSplash,
        isExiting,
    }

    return (
        <SplashContext.Provider value={value}>
            {props.children}
        </SplashContext.Provider>
    )
}

function StargazerProvider(props) {
    const [stargazer, setStargazer] = useState(false);

    function toggleStargazer() {
        if (stargazer === true) {
            setStargazer(false)
        } else {
            setStargazer(true)
        }
    }

    function deactivateStargazer() {
        setStargazer(false);
    }

    const value = {
        stargazer: stargazer,
        toggleStargazer: toggleStargazer,
        deactivateStargazer: deactivateStargazer,
    }

    return (
        <StargazerContext.Provider value={value}>
            {props.children}
        </StargazerContext.Provider>
    );
};

function LibraryProvider(props) {
    const [displayLibrary, setDisplayLibrary] = useState(true);

    function activateBookProfile() {
        setDisplayLibrary(false);
    }

    function deactivateBookProfile() {
        setDisplayLibrary(true);
    }

    const value = {
        displayLibrary: displayLibrary,
        activateBookProfile: activateBookProfile,
        deactivateBookProfile: deactivateBookProfile,
    }

    return (
        <LibraryContext.Provider value={value}>
            {props.children}
        </LibraryContext.Provider>
    );
}

export { SplashContext, SplashProvider, StargazerContext, StargazerProvider, LibraryContext, LibraryProvider };
