// File: src/App.js
import React, { useState, useEffect, useRef } from "react";
import "./App.css";

const GameDuration = 30; // in seconds
const CakeFallInterval = 1000; // ms

function App() {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GameDuration);
  const [cakes, setCakes] = useState([]);
  const [gameStarted, setGameStarted] = useState(false);
  const [playerPos, setPlayerPos] = useState(50); // percentage (0-100)
  const gameAreaRef = useRef(null);
  const cakeId = useRef(0);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!gameStarted) return;
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
        setPlayerPos((pos) => Math.max(0, pos - 5));
      } else if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
        setPlayerPos((pos) => Math.min(90, pos + 5));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameStarted]);

  useEffect(() => {
    if (!gameStarted) return;

    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(interval);
          setGameStarted(false);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [gameStarted]);

  useEffect(() => {
    if (!gameStarted) return;

    const fallInterval = setInterval(() => {
      const newCake = {
        id: cakeId.current++,
        left: Math.random() * 90,
        top: 0,
      };
      setCakes((prev) => [...prev, newCake]);
    }, CakeFallInterval);

    return () => clearInterval(fallInterval);
  }, [gameStarted]);

  useEffect(() => {
    if (!gameStarted) return;
    const moveInterval = setInterval(() => {
      setCakes((prevCakes) => {
        const newCakes = prevCakes
          .map((cake) => ({ ...cake, top: cake.top + 5 }))
          .filter((cake) => {
            // Collision
            if (cake.top >= 85 && Math.abs(cake.left - playerPos) < 10) {
              setScore((s) => s + 1);
              return false;
            }
            // Remove off-screen
            return cake.top < 100;
          });
        return newCakes;
      });
    }, 200);
    return () => clearInterval(moveInterval);
  }, [gameStarted, playerPos]);

  const startGame = () => {
    setScore(0);
    setTimeLeft(GameDuration);
    setCakes([]);
    setGameStarted(true);
    setPlayerPos(50);
  };

  return (
    <div className="game-container" ref={gameAreaRef}>
      {!gameStarted && timeLeft === 0 && (
        <div className="end-screen">
          <h2>🎉 Game Over!</h2>
          <p>Your Score: {score}</p>
          <p>Happy Belated Birthday, Bhai! 🥳</p>
          <button onClick={startGame}>Play Again</button>
        </div>
      )}

      {!gameStarted && timeLeft === GameDuration && (
        <div className="start-screen">
          <h1>Catch the Cake 🎂</h1>
          <p>Move with A/D or ⬅️ ➡️</p>
          <button onClick={startGame}>Start Game</button>
        </div>
      )}

      {gameStarted && (
        <>
          <div className="hud">
            <p>Score: {score}</p>
            <p>Time Left: {timeLeft}s</p>
          </div>

          <div
            className="player"
            style={{ left: `${playerPos}%` }}
          ></div>

          {cakes.map((cake) => (
            <div
              key={cake.id}
              className="cake"
              style={{ left: `${cake.left}%`, top: `${cake.top}%` }}
            >
              🎂
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export default App;
