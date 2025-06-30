const { execSync } = require("child_process")
const fs = require("fs")
const path = require("path")

console.log("🚀 Setting up Voteseva Landing Page Project...\n")

// Function to run commands
function runCommand(command, description) {
  console.log(`📦 ${description}...`)
  try {
    execSync(command, { stdio: "inherit" })
    console.log(`✅ ${description} completed\n`)
  } catch (error) {
    console.error(`❌ Error during ${description}:`, error.message)
    process.exit(1)
  }
}

// Check if package.json exists
if (!fs.existsSync("package.json")) {
  console.log("📝 Creating package.json...")
  const packageJson = {
    name: "voteseva-landing",
    version: "0.1.0",
    private: true,
    scripts: {
      dev: "next dev",
      build: "next build",
      start: "next start",
      lint: "next lint",
    },
  }
  fs.writeFileSync("package.json", JSON.stringify(packageJson, null, 2))
  console.log("✅ package.json created\n")
}

// Install dependencies
const dependencies = [
  "next@^14.0.0",
  "react@^18.0.0",
  "react-dom@^18.0.0",
  "@radix-ui/react-card@^1.0.4",
  "@radix-ui/react-label@^2.0.2",
  "@radix-ui/react-slot@^1.0.2",
  "class-variance-authority@^0.7.0",
  "clsx@^2.0.0",
  "lucide-react@^0.294.0",
  "tailwind-merge@^2.0.0",
  "tailwindcss@^3.3.0",
  "autoprefixer@^10.0.1",
  "postcss@^8.4.31",
]

const devDependencies = [
  "typescript@^5.0.0",
  "@types/node@^20.0.0",
  "@types/react@^18.0.0",
  "@types/react-dom@^18.0.0",
  "eslint@^8.0.0",
  "eslint-config-next@^14.0.0",
]

runCommand(`npm install ${dependencies.join(" ")}`, "Installing main dependencies")
runCommand(`npm install --save-dev ${devDependencies.join(" ")}`, "Installing development dependencies")

console.log("🎉 Project setup complete!")
console.log("\n📋 Next steps:")
console.log('1. Run "npm run dev" to start the development server')
console.log("2. Open http://localhost:3000 in your browser")
console.log("3. Start building your Voteseva application!")
