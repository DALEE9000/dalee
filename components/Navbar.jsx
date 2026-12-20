"use client"

import { useClickAway} from "react-use";
import { useState, useRef, useContext } from "react";

import { Sling as Hamburger } from "hamburger-react";
import { jersey } from '@/components/Fonts';
import { StargazerContext } from '@/components/Context';
import { LightUpText } from '@/components/BoxAnimations';
import clsx from 'clsx';
import Link from "next/link";
import Socials from "@/components/Socials";
import styles from "./Navbar.module.css";

// Warm just the local index when someone points to Library.
function warmLibrary() {
    if (!document.getElementById('dal-night') && !document.querySelector('link[href="/shelf/books-v2.json"]')) {
        const hint = document.createElement('link');
        hint.rel = 'prefetch';
        hint.as = 'fetch';
        hint.crossOrigin = 'anonymous';
        hint.href = '/shelf/books-v2.json';
        document.head.append(hint);
    }
}

export default function Navbar() {
    const context = useContext(StargazerContext);

    const [isOpen, setOpen] = useState(false);
    const ref = useRef(null);

    const links = [
        { href: "/", route: "Home" },
        { href: "/about", route: "About" },
        { href: "/research", route: "Research" },
        { href: "/nerd-corner", route: "Nerd Corner" },
        { href: "/library", route: "Library" },
        { href: "/writing", route: "Writing" },
        { href: "/contact", route: "Contact Me" }
    ]

    const burger = clsx({
        [styles["NavLinks"]]: true,
        [styles["menu-on"]]: isOpen,
    });

    const linkStyles = clsx({
        [styles["link-props"]]: true,
        [jersey.className]: true,
    })

    const thenavbar = clsx({
        [styles["NavBar"]]: isOpen,
    })

    useClickAway(ref, () => setOpen(false));

    return (
        <div className={burger} ref={ref}>
            <div
                className={styles["Hamburger"]}
            >
                <Hamburger
                    toggled={isOpen}
                    size={34}
                    label="Menu"
                    toggle={setOpen}
                />
            </div>
                {isOpen && <nav>
                    <ul
                        id={thenavbar}
                    >
                        {links.map(({ href, route }) => (
                            <li
                                key={href}
                                className={isOpen ? styles["list-item"] : styles["list-item-hidden"]}

                            >
                                <Link
                                    href={href}
                                    onPointerEnter={href === '/library' ? warmLibrary : undefined}
                                    onFocus={href === '/library' ? warmLibrary : undefined}
                                    className={linkStyles}
                                    onClick={() => {
                                        setOpen(false)
                                        context.deactivateStargazer()
                                    }}
                                >
                                    <LightUpText props={linkStyles}>{route}</LightUpText>
                                </Link>
                            </li>
                        ))
                        }

                        <li
                            className={isOpen? styles["list-item"] : styles["list-item-hidden"]}

                        >
                            <button
                                onClick={() => {
                                    context.toggleStargazer();
                                    setOpen(false);
                                }}
                                className={styles['stargazer-button']}
                            >
                                <LightUpText props={linkStyles}>Stargazer</LightUpText>
                            </button>
                        </li>

                        <li
                            className={isOpen? styles["list-item"] : styles["list-item-hidden"]}

                        >
                            <Socials />
                        </li>
                    </ul>
                </nav>}

        </div>
    );
}
