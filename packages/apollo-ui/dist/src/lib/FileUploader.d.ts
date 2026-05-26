import { type Component } from "solid-js";
interface FileUploaderProps {
    accept?: string;
    multiple?: boolean;
    onFiles?: (files: File[]) => void;
    class?: string;
}
export declare const FileUploader: Component<FileUploaderProps>;
export {};
