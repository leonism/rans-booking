import React from 'react';

export type TypesetPreset = 'article' | 'compact' | 'chat' | 'large';

type TypesetElement = 'div' | 'article' | 'section' | 'aside';

interface TypesetProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  /** Rhythm preset. Size still follows the surrounding container. */
  preset?: TypesetPreset;
  /** Semantic wrapper element. Defaults to a plain `div`. */
  as?: TypesetElement;
}

/**
 * Wrapper for rendered HTML or markdown: headings, paragraphs, lists, tables,
 * code and quotes inside get the shadcn/typeset rhythm from `src/index.css` (§3).
 *
 * Content inside a `not-typeset` element (e.g. a bespoke card) is left alone.
 */
export const Typeset: React.FC<TypesetProps> = ({
  children,
  preset,
  as = 'div',
  className,
  ...rest
}) => {
  const Tag = as as React.ElementType;
  const classes = ['typeset', preset ? `typeset-${preset}` : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  );
};
