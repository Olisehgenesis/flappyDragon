# Flappy Dragon - Codebase Analysis

## Current Architecture

### Technology Stack
- **Frontend**: Vanilla HTML/CSS/JavaScript
- **Libraries**:
  - jQuery (DOM manipulation)
  - jQuery.transit (animations)
  - buzz.js (audio/sound effects)
  - html2canvas (screenshot generation)
- **No build system**: Direct file serving
- **No package manager**: Libraries included via CDN/local files

### Game Structure

#### States
1. **SplashScreen** (0): Initial screen with game logo
2. **GameScreen** (1): Active gameplay
3. **ScoreScreen** (2): Game over with scoreboard

#### Core Game Mechanics
- **Physics**:
  - Gravity: 0.25
  - Jump velocity: -4.6
  - Position tracking: 180px initial
  - Rotation based on velocity (max 90°)
  
- **Collision Detection**:
  - Bounding box calculations for player
  - Pipe/tower collision detection
  - Ground/ceiling collision
  - Dynamic bounding box based on rotation

- **Pipe System**:
  - Random height generation
  - Continuous spawning (every 1600ms)
  - Animation-based movement
  - Removal when off-screen

#### Features
1. **Scoring System**:
   - Score increments on passing pipes
   - High score stored in cookies
   - Medal system (bronze: 10+, silver: 20+, gold: 30+, platinum: 40+)

2. **Audio**:
   - Jump sound (sfx_wing.ogg)
   - Score sound (sfx_point.ogg)
   - Hit sound (sfx_hit.ogg)
   - Die sound (sfx_die.ogg)
   - Swoosh sound (sfx_swooshing.ogg)
   - Volume control (30%)

3. **Controls**:
   - Spacebar: Jump/Start game/Replay
   - Mouse/Touch: Jump/Start game
   - P key: Pause/Resume

4. **Social Features**:
   - Twitter sharing
   - Facebook sharing
   - Reddit sharing
   - WhatsApp sharing
   - LinkedIn sharing
   - Screenshot download

5. **Debug Mode**:
   - Query parameter: `?debug`
   - Shows bounding boxes
   - Easy mode: `?easy` (larger pipe gaps)
   - No pipes mode: `?nopipes`

### File Structure
```
/
├── index.html          # Main HTML structure
├── css/
│   ├── reset.css      # CSS reset
│   └── main.css       # Game styles & animations
├── js/
│   ├── jquery.min.js
│   ├── jquery.transit.min.js
│   ├── buzz.min.js
│   ├── html2canvas.min.js
│   └── main.js        # Game logic (643 lines)
└── assets/
    ├── images/        # Sprites, backgrounds, UI elements
    └── sounds/        # OGG audio files
```

### Key Dependencies to Replace

1. **jQuery** → React hooks (useState, useRef, useEffect)
2. **jQuery.transit** → CSS transitions or Framer Motion
3. **buzz.js** → Web Audio API or use-sound hook
4. **Cookies** → localStorage or Next.js cookies
5. **Direct DOM manipulation** → React state management

### Conversion Strategy

#### Phase 1: Next.js Setup
- Initialize Next.js project with TypeScript
- Set up project structure
- Configure asset handling

#### Phase 2: Component Architecture
- `GameContainer`: Main game wrapper
- `GameScreen`: Gameplay area
- `SplashScreen`: Start screen
- `ScoreScreen`: Game over screen
- `Player`: Dragon/bird component
- `Pipe`: Obstacle component
- `ScoreDisplay`: Score rendering
- `Medal`: Medal display

#### Phase 3: Game Logic Conversion
- Convert game loop to React hooks (useEffect with requestAnimationFrame)
- Replace jQuery selectors with React refs
- Convert state management to React state
- Implement collision detection with React refs

#### Phase 4: Audio System
- Replace buzz.js with Web Audio API or use-sound
- Implement sound manager hook

#### Phase 5: Styling
- Convert CSS to CSS Modules or styled-components
- Preserve animations
- Maintain responsive design

#### Phase 6: Features
- Implement localStorage for high scores
- Port social sharing functionality
- Implement screenshot feature with html2canvas
- Add pause functionality

### Technical Considerations

1. **Performance**:
   - Use `requestAnimationFrame` instead of `setInterval`
   - Optimize re-renders with React.memo
   - Use CSS transforms for animations (GPU accelerated)

2. **State Management**:
   - Game state: useState + useReducer
   - Player position: useRef for DOM access
   - Pipes: Array state with React keys

3. **Audio**:
   - Preload sounds on mount
   - Use Web Audio API for better control
   - Handle mobile browser restrictions

4. **Responsive Design**:
   - Maintain current fixed dimensions or make responsive
   - Touch event handling
   - Keyboard event handling

5. **SEO & Meta**:
   - Preserve Open Graph tags
   - Add Next.js Head component
   - Maintain social sharing functionality

### Migration Challenges

1. **Animation Timing**: jQuery.transit animations need CSS transition equivalents
2. **DOM Measurements**: getBoundingClientRect() calls need refs
3. **Audio Compatibility**: Mobile browser audio restrictions
4. **Game Loop**: Converting setInterval to React-friendly loop
5. **State Synchronization**: Ensuring game state updates correctly

### Next Steps
1. Create Next.js project structure
2. Set up TypeScript configuration
3. Create component structure
4. Port game logic incrementally
5. Test and refine

