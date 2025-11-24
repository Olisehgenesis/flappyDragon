'use client';

import { forwardRef } from 'react';

interface PipeProps {
  id: string;
  topHeight: number;
  bottomHeight: number;
  debug?: boolean;
}

const Pipe = forwardRef<HTMLDivElement, PipeProps>(({ id, topHeight, bottomHeight, debug = false }, ref) => {
  return (
    <>
      <div className="pipe animated" id={id} ref={ref}>
        <div className="pipe_upper" style={{ height: `${topHeight}px` }}></div>
        <div className="pipe_lower" style={{ height: `${bottomHeight}px` }}></div>
      </div>
      {debug && (
        <div
          className="boundingbox"
          id="pipebox"
          style={{
            position: 'absolute',
            left: '0px',
            top: `${topHeight}px`,
            height: '90px',
            width: '52px',
          }}
        />
      )}
    </>
  );
});

Pipe.displayName = 'Pipe';

export default Pipe;
