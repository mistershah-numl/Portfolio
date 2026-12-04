import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, MessageSquare, Globe, Coins, Shield, FileCode } from "lucide-react";
import { servicesQuery } from "@/lib/site-data";

const iconMap: Record<string, typeof Globe> = { globe: Globe, coins: Coins, shield: Shield, file: FileCode, link: Coins };

export function Services({ onQuote }: { onQuote: (title?: string) => void }) {
  const { data: services = [] } = useQuery(servicesQuery);

  return (
    <motion.section id="services" className="py-20 px-6 lg:px-4"
      initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ duration: 0.8 }} viewport={{ once: true }}
    >
      <div className="container mx-auto px-6 lg:px-4">
        <motion.h2
          className="text-4xl font-bold text-center mb-16 bg-gradient-to-r from-slate-900 to-orange-900 dark:from-white dark:to-orange-300 bg-clip-text text-transparent"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} viewport={{ once: true }}
        >Professional Services</motion.h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((service, index) => {
            const Icon = iconMap[service.icon] ?? Globe;
            return (
              <motion.div key={service.id}
                initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.8 }} viewport={{ once: true }}
                whileHover={{ y: -10 }} className="group"
              >
                <Card className="text-center p-8 h-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-slate-200 dark:border-slate-700 hover:shadow-2xl transition-all duration-500 group-hover:border-blue-300 dark:group-hover:border-cyan-400 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-purple-600/5 dark:from-cyan-600/10 dark:to-purple-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="relative z-10">
                    <motion.div whileHover={{ scale: 1.1, rotate: 5 }} transition={{ duration: 0.3 }}>
                      <Icon className="w-16 h-16 text-blue-600 dark:text-cyan-400 mx-auto mb-6" />
                    </motion.div>
                    <h3 className="text-xl font-semibold mb-4 text-slate-800 dark:text-white">{service.title}</h3>
                    <p className="text-slate-600 dark:text-slate-300 mb-6">{service.description}</p>

                    <div className="space-y-2 mb-6">
                      {service.features.map((f, i) => (
                        <div key={i} className="flex items-center justify-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                          <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" /> {f}
                        </div>
                      ))}
                    </div>

                    {service.starting_price && (
                      <div className="text-lg font-semibold text-blue-600 dark:text-blue-400 mb-6">
                        Starting at {service.starting_price}
                      </div>
                    )}

                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Button
                        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-400 dark:to-purple-400 hover:from-blue-700 hover:to-purple-700 dark:hover:from-cyan-600 dark:hover:to-purple-600 text-white opacity-0 group-hover:opacity-100 transition-all duration-300"
                        onClick={() => onQuote(service.title)}
                      >
                        <MessageSquare className="w-4 h-4 mr-2" /> Get Quote
                      </Button>
                    </motion.div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
