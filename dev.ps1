<#
.SYNOPSIS
    Starts FootballGames Full Stack Development Environment.
.DESCRIPTION
    Runs Laravel API (port 8000), Vite React frontend (port 5173),
    Queue worker, and Reverb WebSocket server (port 8080) concurrently.
#>
Write-Host "===================================================================" -ForegroundColor Cyan
Write-Host "  Starting FootballGames (Laravel API + React Vite + Queue + WS)   " -ForegroundColor Green
Write-Host "===================================================================" -ForegroundColor Cyan
npm run dev

