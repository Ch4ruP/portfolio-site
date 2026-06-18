import { useCallback, useEffect, useRef, useState } from 'react';
import { NAV_ITEMS } from '../data/sections';

const DESKTOP_QUERY = '(min-width: 901px)';
const KNOB_SIZE_DESKTOP = 44;


function getRailTravel(railRect) {
  return railRect.height - KNOB_SIZE_DESKTOP;
}

export default function Sidebar({ activeSection, onNavigate }) {
  const scrollRef = useRef(null);
  const railRef = useRef(null);
  const knobRef = useRef(null);
  const itemRefs = useRef({});
  const isDraggingRef = useRef(false);

  const [knobOffset, setKnobOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const setItemRef = useCallback((id) => (node) => {
    if (node) {
      itemRefs.current[id] = node;
    } else {
      delete itemRefs.current[id];
    }
  }, []);

  const clampOffset = useCallback((offset, railRect) => {
    const max = getRailTravel(railRect);
    return Math.max(0, Math.min(offset, max));
  }, []);

  const offsetFromPointer = useCallback((clientX, clientY, railRect) => {
    return clientY - railRect.top - KNOB_SIZE_DESKTOP / 2;
  }, []);

  const findNearestSection = useCallback((offset) => {
    const rail = railRef.current;
    if (!rail) return NAV_ITEMS[0].id;

    const railRect = rail.getBoundingClientRect();

    const knobCenter = railRect.top + offset + KNOB_SIZE_DESKTOP / 2;
    let nearest = NAV_ITEMS[0].id;
    let minDist = Infinity;

    for (const { id } of NAV_ITEMS) {
      const el = itemRefs.current[id];
      if (!el) continue;

      const rect = el.getBoundingClientRect();
      const itemCenter = rect.top + rect.height / 2;
      const dist = Math.abs(itemCenter - knobCenter);

      if (dist < minDist) {
        minDist = dist;
        nearest = id;
      }
    }

    return nearest;
  }, []);

  const updateKnobPosition = useCallback(() => {
    if (isDraggingRef.current) return;

    const rail = railRef.current;
    if (!rail) return;

    const railRect = rail.getBoundingClientRect();
    const activeIndex = NAV_ITEMS.findIndex(({ id }) => id === activeSection);

    const activeEl = itemRefs.current[activeSection];
    if (!activeEl) return;

    const activeRect = activeEl.getBoundingClientRect();
    const activeCenter = activeRect.top + activeRect.height / 2;
    const offset = activeCenter - railRect.top - KNOB_SIZE_DESKTOP / 2;
    setKnobOffset(clampOffset(offset, railRect));
  }, [activeSection, clampOffset]);

  const applyDragPosition = useCallback(
    (clientX, clientY) => {
      const rail = railRef.current;
      if (!rail) return;

      const railRect = rail.getBoundingClientRect();
      const offset = clampOffset(
        offsetFromPointer(clientX, clientY, railRect),
        railRect
      );

      setKnobOffset(offset);
      const nearest = findNearestSection(offset);
      if (nearest !== activeSection) {
        onNavigate(nearest);
      }
    },
    [
      activeSection,
      clampOffset,
      findNearestSection,
      offsetFromPointer,
      onNavigate,
    ],
  );

  const scrollActiveIntoView = useCallback(() => {
    if (isDraggingRef.current) return;

    const activeEl = itemRefs.current[activeSection];
    const scrollEl = scrollRef.current;
    if (!activeEl || !scrollEl) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    activeEl.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  }, [activeSection]);

  const handlePointerDown = useCallback(
    (e) => {
      e.preventDefault();
      knobRef.current?.setPointerCapture(e.pointerId);
      isDraggingRef.current = true;
      setIsDragging(true);
      applyDragPosition(e.clientX, e.clientY);
    },
    [applyDragPosition],
  );

  const handlePointerMove = useCallback(
    (e) => {
      if (!isDraggingRef.current) return;
      applyDragPosition(e.clientX, e.clientY);
    },
    [applyDragPosition],
  );

  const handlePointerUp = useCallback(
    (e) => {
      if (!isDraggingRef.current) return;

      if (knobRef.current?.hasPointerCapture(e.pointerId)) {
        knobRef.current.releasePointerCapture(e.pointerId);
      }

      isDraggingRef.current = false;
      setIsDragging(false);
      updateKnobPosition();
      scrollActiveIntoView();
    },
    [updateKnobPosition, scrollActiveIntoView],
  );

  useEffect(() => {
    const scrollEl = scrollRef.current;
    const rail = railRef.current;

    updateKnobPosition();

    window.addEventListener('resize', updateKnobPosition);

    const mq = window.matchMedia(DESKTOP_QUERY);
    const onMqChange = () => updateKnobPosition();
    mq.addEventListener('change', onMqChange);

    const onScroll = () => { updateKnobPosition(); };
    scrollEl?.addEventListener('scroll', onScroll, { passive: true });

    let observer;
    if (typeof ResizeObserver !== 'undefined' && rail) {
      observer = new ResizeObserver(updateKnobPosition);
      observer.observe(rail);
      if (scrollEl) observer.observe(scrollEl);
    }

    return () => {
      window.removeEventListener('resize', updateKnobPosition);
      scrollEl?.removeEventListener('scroll', onScroll);
      mq.removeEventListener('change', onMqChange);
      observer?.disconnect();
    };
  }, [updateKnobPosition]);

  const activeIndex = NAV_ITEMS.findIndex(({ id }) => id === activeSection);
  const activeLabel = NAV_ITEMS[activeIndex]?.label ?? '';

  const knobStyle = { top: knobOffset, left: '50%', transform: 'translateX(-50%)' };

  return (
    <aside className="sidebar">
      <div className="sidebar-rail" ref={railRef}>
        <div className="sidebar-line" aria-hidden="true" />
        <div
          ref={knobRef}
          className={`sidebar-knob${isDragging ? ' sidebar-knob--dragging' : ''}`}
          style={knobStyle}
          role="slider"
          tabIndex={0}
          aria-label="Select section"
          aria-valuemin={0}
          aria-valuemax={NAV_ITEMS.length - 1}
          aria-valuenow={activeIndex}
          aria-valuetext={activeLabel}
          aria-orientation={'vertical'}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <span className="sidebar-knob__outer" aria-hidden="true" />
          <span className="sidebar-knob__inner" aria-hidden="true" />
          <span className="sidebar-knob__dot" aria-hidden="true" />
        </div>
      </div>
      <nav className="sidebar-nav" aria-label="Sections">
        <div className="sidebar-nav__scroll" ref={scrollRef}>
          <ul>
            {NAV_ITEMS.map(({ id, label }) => (
              <li key={id} ref={setItemRef(id)}>
                <button
                  type="button"
                  className={`nav-link${activeSection === id ? ' nav-link--active' : ''}`}
                  onClick={() => onNavigate(id)}
                  aria-current={activeSection === id ? 'page' : undefined}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </aside>
  );
}
