"use client"

import { useEffect } from 'react'

declare global {
  interface Window {
    particlesJS: any
  }
}

interface ParticlesBackgroundProps {
  id?: string
  className?: string
}

export default function ParticlesBackground({ 
  id = "particles-js", 
  className = "absolute inset-0 w-full h-full" 
}: ParticlesBackgroundProps) {
  useEffect(() => {
    // Carrega o script do particles.js dinamicamente
    const script = document.createElement('script')
    script.src = 'https://cdn.jsdelivr.net/particles.js/2.0.0/particles.min.js'
    script.async = true
    
    script.onload = () => {
      if (window.particlesJS) {
        window.particlesJS(id, {
          "particles": {
            "number": { 
              "value": 80, 
              "density": { 
                "enable": true, 
                "value_area": 800 
              } 
            },
            "color": { 
              "value": "#8E2DE2" 
            },
            "shape": { 
              "type": "circle" 
            },
            "opacity": { 
              "value": 0.3 
            },
            "size": { 
              "value": 3 
            },
            "line_linked": {
              "enable": true,
              "distance": 150,
              "color": "#4A00E0",
              "opacity": 0.2,
              "width": 1
            },
            "move": { 
              "enable": true, 
              "speed": 2 
            }
          },
          "interactivity": {
            "events": {
              "onhover": { 
                "enable": true, 
                "mode": "repulse" 
              }
            }
          }
        })
        
        // Aplica z-index ao canvas das partículas
        setTimeout(() => {
          const canvas = document.querySelector(`#${id} canvas`) as HTMLCanvasElement
          if (canvas) {
            canvas.style.position = 'absolute'
            canvas.style.zIndex = '5'
          }
        }, 100)
      }
    }
    
    document.head.appendChild(script)
    
    return () => {
      // Cleanup: remove o script quando o componente for desmontado
      if (document.head.contains(script)) {
        document.head.removeChild(script)
      }
    }
  }, [id])

  return <div id={id} className={className} style={{ zIndex: 5 }} />
}
