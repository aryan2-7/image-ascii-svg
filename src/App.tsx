import converterHtml from '../ascii-svg-converter.html?raw'

const styleMatch = converterHtml.match(/<style>([\s\S]*?)<\/style>/)
const bodyMatch = converterHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/)
const titleMatch = converterHtml.match(/<title>([^<]*)<\/title>/)

const converterStyles = styleMatch ? styleMatch[1] : ''
const converterBody = bodyMatch ? bodyMatch[1] : ''

if (titleMatch) {
  document.title = titleMatch[1]
}

function App() {
  return (
    <>
      <style>{converterStyles}</style>
      <div dangerouslySetInnerHTML={{ __html: converterBody }} />
    </>
  )
}

export default App