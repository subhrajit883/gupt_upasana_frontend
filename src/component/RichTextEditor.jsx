import { useCallback, useEffect, useRef, useState } from "react";
import {
    AlignCenter,
    AlignLeft,
    AlignRight,
    Bold,
    Heading2,
    Italic,
    List,
    ListOrdered,
    Redo2,
    RemoveFormatting,
    Strikethrough,
    Underline,
    Undo2,
} from "lucide-react";
import { isEmptyRichHtml, normalizeRichHtml, sanitizeRichHtml } from "../utils/richText";

const ToolbarButton = ({ active = false, label, onClick, children }) => (
    <button
        type="button"
        title={label}
        aria-label={label}
        aria-pressed={active}
        onMouseDown={(e) => e.preventDefault()}
        onClick={onClick}
        className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm transition ${
            active
                ? "bg-[#4a0a0d] text-[#e7c66b] shadow-xs"
                : "text-gray-600 hover:bg-[#fbf2d9] hover:text-[#4a0a0d]"
        }`}
    >
        {children}
    </button>
);

const RichTextEditor = ({
    value = "",
    onChange,
    placeholder = "Describe this service...",
}) => {
    const editorRef = useRef(null);
    const lastCommittedRef = useRef(null);
    const [focused, setFocused] = useState(false);
    const [activeFormats, setActiveFormats] = useState({
        bold: false,
        italic: false,
        underline: false,
        strikeThrough: false,
        unorderedList: false,
        orderedList: false,
        heading: false,
        alignLeft: false,
        alignCenter: false,
        alignRight: false,
    });

    const syncToolbarState = useCallback(() => {
        if (!editorRef.current) return;
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0) return;
        if (!editorRef.current.contains(selection.anchorNode)) return;

        try {
            const block = String(document.queryCommandValue("formatBlock") || "").toLowerCase();
            setActiveFormats({
                bold: document.queryCommandState("bold"),
                italic: document.queryCommandState("italic"),
                underline: document.queryCommandState("underline"),
                strikeThrough: document.queryCommandState("strikeThrough"),
                unorderedList: document.queryCommandState("insertUnorderedList"),
                orderedList: document.queryCommandState("insertOrderedList"),
                heading: block === "h3" || block === "<h3>",
                alignLeft: document.queryCommandState("justifyLeft"),
                alignCenter: document.queryCommandState("justifyCenter"),
                alignRight: document.queryCommandState("justifyRight"),
            });
        } catch {
            // Ignore browsers where queryCommandState throws on detached nodes
        }
    }, []);

    // Sync incoming external value (create/edit modal open/reset) without disrupting typing
    useEffect(() => {
        const el = editorRef.current;
        if (!el) return;

        const normalizedIncoming = normalizeRichHtml(value);
        if (lastCommittedRef.current === value || el.innerHTML === normalizedIncoming) {
            return;
        }

        el.innerHTML = normalizedIncoming;
        lastCommittedRef.current = normalizedIncoming;
    }, [value]);

    useEffect(() => {
        document.addEventListener("selectionchange", syncToolbarState);
        return () => document.removeEventListener("selectionchange", syncToolbarState);
    }, [syncToolbarState]);

    const emitChange = useCallback(() => {
        const el = editorRef.current;
        if (!el) return;

        const rawHtml = el.innerHTML;
        const nextValue = isEmptyRichHtml(rawHtml) ? "" : sanitizeRichHtml(rawHtml);
        lastCommittedRef.current = nextValue;
        onChange?.(nextValue);
        syncToolbarState();
    }, [onChange, syncToolbarState]);

    const exec = (command, commandValue = null) => {
        const el = editorRef.current;
        if (!el) return;
        el.focus();
        try {
            document.execCommand("defaultParagraphSeparator", false, "p");
            document.execCommand(command, false, commandValue);
        } catch {
            // Ignore unsupported commands
        }
        emitChange();
    };

    const toggleHeading = () => {
        const nextTag = activeFormats.heading ? "p" : "h3";
        exec("formatBlock", nextTag);
    };

    const handlePaste = (e) => {
        const html = e.clipboardData?.getData("text/html");
        const text = e.clipboardData?.getData("text/plain");
        if (!html && !text) return;

        e.preventDefault();
        if (html) {
            const clean = sanitizeRichHtml(html);
            document.execCommand("insertHTML", false, clean);
        } else {
            document.execCommand("insertText", false, text);
        }
        emitChange();
    };

    const isEmpty = isEmptyRichHtml(value);

    return (
        <div
            className={`overflow-hidden rounded-xl border bg-white transition ${
                focused
                    ? "border-[#e7c66b] ring-2 ring-[#e7c66b]/20"
                    : "border-gray-200"
            }`}
        >
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-1 border-b border-gray-200 bg-[#fcfaf5] px-2.5 py-2">
                <ToolbarButton label="Bold" active={activeFormats.bold} onClick={() => exec("bold")}>
                    <Bold size={15} />
                </ToolbarButton>
                <ToolbarButton label="Italic" active={activeFormats.italic} onClick={() => exec("italic")}>
                    <Italic size={15} />
                </ToolbarButton>
                <ToolbarButton label="Underline" active={activeFormats.underline} onClick={() => exec("underline")}>
                    <Underline size={15} />
                </ToolbarButton>
                <ToolbarButton label="Strikethrough" active={activeFormats.strikeThrough} onClick={() => exec("strikeThrough")}>
                    <Strikethrough size={15} />
                </ToolbarButton>

                <span className="mx-1 h-5 w-px bg-gray-200" aria-hidden="true" />

                <ToolbarButton label="Heading" active={activeFormats.heading} onClick={toggleHeading}>
                    <Heading2 size={15} />
                </ToolbarButton>
                <ToolbarButton label="Bullet list" active={activeFormats.unorderedList} onClick={() => exec("insertUnorderedList")}>
                    <List size={15} />
                </ToolbarButton>
                <ToolbarButton label="Numbered list" active={activeFormats.orderedList} onClick={() => exec("insertOrderedList")}>
                    <ListOrdered size={15} />
                </ToolbarButton>

                <span className="mx-1 h-5 w-px bg-gray-200" aria-hidden="true" />

                <ToolbarButton label="Align left" active={activeFormats.alignLeft} onClick={() => exec("justifyLeft")}>
                    <AlignLeft size={15} />
                </ToolbarButton>
                <ToolbarButton label="Align center" active={activeFormats.alignCenter} onClick={() => exec("justifyCenter")}>
                    <AlignCenter size={15} />
                </ToolbarButton>
                <ToolbarButton label="Align right" active={activeFormats.alignRight} onClick={() => exec("justifyRight")}>
                    <AlignRight size={15} />
                </ToolbarButton>

                <span className="mx-1 h-5 w-px bg-gray-200" aria-hidden="true" />

                <ToolbarButton label="Undo" onClick={() => exec("undo")}>
                    <Undo2 size={15} />
                </ToolbarButton>
                <ToolbarButton label="Redo" onClick={() => exec("redo")}>
                    <Redo2 size={15} />
                </ToolbarButton>
                <ToolbarButton label="Clear formatting" onClick={() => exec("removeFormat")}>
                    <RemoveFormatting size={15} />
                </ToolbarButton>
            </div>

            {/* Editable Area */}
            <div className="relative">
                {isEmpty && !focused && (
                    <p className="pointer-events-none absolute top-3 left-4 text-sm text-gray-400">
                        {placeholder}
                    </p>
                )}
                <div
                    ref={editorRef}
                    contentEditable
                    suppressContentEditableWarning
                    role="textbox"
                    aria-multiline="true"
                    aria-label="Service description editor"
                    onInput={emitChange}
                    onPaste={handlePaste}
                    onFocus={() => {
                        setFocused(true);
                        syncToolbarState();
                    }}
                    onBlur={() => {
                        setFocused(false);
                        emitChange();
                    }}
                    onKeyUp={syncToolbarState}
                    onMouseUp={syncToolbarState}
                    className="rich-text-content min-h-[140px] max-h-[300px] overflow-y-auto px-4 py-3 text-sm leading-relaxed text-gray-700 outline-none"
                />
            </div>
        </div>
    );
};

export default RichTextEditor;
