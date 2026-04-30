# Simple script to start Ricoh SNMP Agent
Write-Host "==========================================" -ForegroundColor Green
Write-Host "   Ricoh SNMP Agent - Starting" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
Write-Host ""

# Check Java
Write-Host "Checking Java..." -ForegroundColor Yellow
if (Get-Command java -ErrorAction SilentlyContinue) {
    Write-Host "Java found" -ForegroundColor Green
    java -version
} else {
    Write-Host "ERROR: Java not installed" -ForegroundColor Red
    Write-Host "Please install Java 17 or higher" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "Setting up local Maven..." -ForegroundColor Yellow

# Setup local Maven
$MavenHome = "$env:USERPROFILE\maven-local\apache-maven-3.9.6"
$MavenBin = "$MavenHome\bin"
$MavenCmd = "$MavenBin\mvn.cmd"

# Check if local Maven is installed
if (Test-Path $MavenCmd) {
    Write-Host "Local Maven found" -ForegroundColor Green
    
    # Configure environment variables for this session
    $env:MAVEN_HOME = $MavenHome
    $env:PATH = "$MavenBin;$env:PATH"
    
    Write-Host "Environment variables configured" -ForegroundColor Green
} else {
    Write-Host "Local Maven not found" -ForegroundColor Red
    Write-Host "Please run: INSTALL_MAVEN_LOCAL.bat" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "Compiling project..." -ForegroundColor Yellow

# Compile with local Maven
try {
    & $MavenCmd clean package -DskipTests
    if ($LASTEXITCODE -ne 0) {
        throw "Compilation error"
    }
    Write-Host "Compilation successful!" -ForegroundColor Green
} catch {
    Write-Host "ERROR during compilation" -ForegroundColor Red
    Write-Host "Message: $_" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "Starting SNMP Agent..." -ForegroundColor Yellow
Write-Host "Port: 8082" -ForegroundColor Cyan
Write-Host "API: http://localhost:8082/api" -ForegroundColor Cyan
Write-Host "H2 Console: http://localhost:8082/api/h2-console" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press Ctrl+C to stop the agent" -ForegroundColor White
Write-Host ""

# Check if JAR exists
$JarPath = "target\ricoh-monitor-snmp-agent-1.0.0.jar"
if (Test-Path $JarPath) {
    Write-Host "Starting application..." -ForegroundColor Green
    try {
        java -jar $JarPath
    } catch {
        Write-Host "ERROR during startup: $_" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
} else {
    Write-Host "ERROR: JAR file not found: $JarPath" -ForegroundColor Red
    Write-Host "Check if compilation was successful" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}
