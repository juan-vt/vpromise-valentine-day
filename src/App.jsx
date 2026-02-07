import ValentineCard from './components/ValentineCard'

function App() {
  return (
    <div className="w-full h-full flex flex-col justify-center items-center relative">
      <img src="/logo.svg" alt="Logo" className="w-full max-w-96" />
      <ValentineCard />
    </div>
  )
}

export default App
