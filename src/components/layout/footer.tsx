import React from 'react';

export function Footer() {
  return (
    <footer className="border-t py-8 bg-background">
      <div className="max-w-7xl mx-auto px-4 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Timhirt Academy. All rights reserved.
      </div>
    </footer>
  );
}
