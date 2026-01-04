import React, { useEffect, useRef } from 'react';

/**
 * MathText Component
 * Renders text containing LaTeX math notations ($...$ for inline, $$...$$ for block).
 * Uses window.renderMathInElement from KaTeX auto-render extension.
 */
const MathText = ({ text, className = "" }) => {
    const containerRef = useRef(null);

    useEffect(() => {
        const renderMath = () => {
            if (containerRef.current && window.renderMathInElement) {
                try {
                    window.renderMathInElement(containerRef.current, {
                        delimiters: [
                            { left: "$$", right: "$$", display: true },
                            { left: "$", right: "$", display: false },
                            { left: "\\(", right: "\\)", display: false },
                            { left: "\\[", right: "\\]", display: true }
                        ],
                        throwOnError: false
                    });
                } catch (err) {
                    console.error("KaTeX rendering error:", err);
                }
            } else if (!window.renderMathInElement) {
                // Retry in 100ms
                setTimeout(renderMath, 100);
            }
        };

        renderMath();
    }, [text]);

    // Pre-process text to clean up AI-specific and DB-specific quirks
    const processText = (raw) => {
        if (!raw) return '';

        let processed = raw.toString();

        // 0. LaTeX Recovery: Handle common control character corruptions
        // \f -> form feed (corrupts \frac), \t -> tab (corrupts \text)
        processed = processed
            .replace(/\f/g, '\\f')
            .replace(/\t/g, '\\t')
            .replace(/\n/g, ' ')
            .replace(/\r/g, '');

        // 1. Double backslash normalization (common in DB-saved LaTeX)
        // Only replace double backslashes if they are not part of an escaped sequence already
        // But for KaTeX, we usually just need single backslashes for commands
        processed = processed.replace(/\\\\([a-zA-Z])/g, '\\$1');

        // 2. Handle specific chemistry/physics quirks
        processed = processed
            .replace(/\\mathrm{~}/g, '\\mathrm{ }') // Replace non-breaking space in mathrm
            .replace(/(\d)~([a-zA-Z])/g, '$1 $2') // Replace ~ between number and unit
            .replace(/~/g, ' '); // General ~ to space replacement

        // 3. Simple HTML entity decoding for common cases
        processed = processed
            .replace(/&nbsp;/g, ' ')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&amp;/g, '&')
            .replace(/&quot;/g, '"');

        // 4. Auto-delimit search: If the text looks like purely LaTeX (starts with \) and lacks delimiters, wrap it
        // This is especially useful for options which AI often returns as raw LaTeX
        if (processed.trim().startsWith('\\') && !processed.includes('$')) {
            processed = `$${processed.trim()}$`;
        }

        return processed;
    };

    const formattedText = processText(text);

    return (
        <div
            ref={containerRef}
            className={`math-container ${className}`}
            style={{ wordBreak: 'break-word' }}
        >
            {formattedText}
        </div>
    );
};

export default MathText;
