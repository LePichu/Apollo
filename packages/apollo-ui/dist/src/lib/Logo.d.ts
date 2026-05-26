import type { JSX } from "solid-js";
interface LogoProps {
    speed?: number;
    loop?: boolean;
    class?: string;
    style?: JSX.CSSProperties;
}
export default function Logo(props: LogoProps): JSX.Element;
export {};
