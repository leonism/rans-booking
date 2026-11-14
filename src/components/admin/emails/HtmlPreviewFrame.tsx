import React, { useEffect, useRef } from 'react';

interface HtmlPreviewFrameProps {
  title: string;
  srcDoc: string;
  className?: string;
}

export const HtmlPreviewFrame: React.FC<HtmlPreviewFrameProps> = ({ title, srcDoc, className = '' }) => {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    try {
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!doc) return;
      doc.open();
      doc.write(srcDoc || '<!doctype html><html><body></body></html>');
      doc.close();
    } catch {
      // Fallback: srcDoc attribute will be used on initial render; ignore write errors.
    }
  }, [srcDoc]);

  return (
    <iframe
      ref={iframeRef}
      title={title}
      sandbox="allow-same-origin"
      className={className}
      srcDoc={srcDoc}
    />
  );
};
