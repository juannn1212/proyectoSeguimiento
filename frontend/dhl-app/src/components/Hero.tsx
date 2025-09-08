import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Truck, Package, MapPin } from 'lucide-react'

export default function Hero() {
  return (
    <section className="relative min-h-[50vh] overflow-hidden rounded-3xl bg-gradient-to-br from-red-600 via-red-500 to-yellow-400 text-white md:min-h-[60vh]">
      {/* Animated background elements */}
      <div className="absolute inset-0">
        <div className="absolute -top-20 -right-20 h-40 w-40 rounded-full bg-yellow-300/30 blur-3xl animate-pulse md:-top-40 md:-right-40 md:h-80 md:w-80" />
        <div className="absolute -bottom-20 -left-20 h-40 w-40 rounded-full bg-red-400/30 blur-3xl animate-pulse delay-1000 md:-bottom-40 md:-left-40 md:h-80 md:w-80" />
        <div className="absolute top-10 left-1/4 h-16 w-16 rounded-full bg-white/10 blur-xl animate-bounce md:top-20 md:h-32 md:w-32" />
      </div>
      
      <div className="relative z-10 flex min-h-[50vh] items-center justify-center px-4 py-12 md:min-h-[60vh] md:px-8 md:py-16">
        <div className="max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mb-6 md:mb-8"
          >
            <h1 className="mb-4 text-3xl font-bold leading-tight md:mb-6 md:text-5xl lg:text-7xl">
              Envía con
              <span className="block bg-gradient-to-r from-yellow-300 to-yellow-100 bg-clip-text text-transparent">
                DHL Express
              </span>
            </h1>
            <p className="mx-auto max-w-2xl text-base text-red-50 md:text-xl lg:text-2xl">
              Cotizaciones en tiempo real, envíos con etiqueta PDF y tracking completo. 
              Todo en una plataforma moderna y elegante.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mb-8 flex flex-col gap-3 sm:flex-row sm:justify-center md:mb-12 md:gap-4"
          >
            <Link 
              to="/rates"
              className="group relative overflow-hidden rounded-xl bg-white px-6 py-3 text-base font-semibold text-red-600 shadow-2xl transition-all hover:scale-105 hover:shadow-3xl md:px-8 md:py-4 md:text-lg"
            >
              <span className="relative z-10">Cotizar Ahora</span>
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-100 to-white opacity-0 transition-opacity group-hover:opacity-100" />
            </Link>
            <Link 
              to="/tracking"
              className="rounded-xl border-2 border-white/30 px-6 py-3 text-base font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20 hover:scale-105 md:px-8 md:py-4 md:text-lg"
            >
              Rastrear Envío
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex justify-center gap-6 md:gap-12"
          >
            <div className="text-center">
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-white/20 backdrop-blur md:h-16 md:w-16">
                <Package className="h-5 w-5 md:h-8 md:w-8" />
              </div>
              <div className="text-xs text-red-50 md:text-sm">Cotizaciones</div>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-white/20 backdrop-blur md:h-16 md:w-16">
                <Truck className="h-5 w-5 md:h-8 md:w-8" />
              </div>
              <div className="text-xs text-red-50 md:text-sm">Envíos</div>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-white/20 backdrop-blur md:h-16 md:w-16">
                <MapPin className="h-5 w-5 md:h-8 md:w-8" />
              </div>
              <div className="text-xs text-red-50 md:text-sm">Tracking</div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}