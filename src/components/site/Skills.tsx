import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Globe, Server, Coins, Shield, Database, Wrench, Code2 } from "lucide-react";
import { skillsQuery, type Skill } from "@/lib/site-data";
import { IconPreview } from "@/components/admin/IconPicker";

const catIcon: Record<string, typeof Globe> = {
  frontend: Globe, backend: Server, blockchain: Coins, cybersecurity: Shield, database: Database, tools: Wrench,
};
const catColor: Record<string, string> = {
  frontend: "text-blue-600 dark:text-cyan-400",
  backend: "text-green-600 dark:text-green-400",
  blockchain: "text-purple-600 dark:text-purple-400",
  cybersecurity: "text-red-600 dark:text-red-400",
  database: "text-orange-600 dark:text-orange-400",
  tools: "text-indigo-600 dark:text-indigo-400",
};

export function Skills() {
  const { data } = useQuery(skillsQuery);
  const categories = data?.categories ?? [];
  const skills = data?.skills ?? [];

  return (
    <motion.section id="skills" className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-4"
      initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ duration: 0.8 }} viewport={{ once: true }}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2
          className="text-3xl lg:text-4xl font-bold text-center mb-8 sm:mb-12 lg:mb-16 bg-gradient-to-r from-gray-900 to-purple-900 dark:from-gray-100 dark:to-purple-300 bg-clip-text text-transparent"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} viewport={{ once: true }}
        >Technical Expertise</motion.h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {categories.map((cat, ci) => {
            const key = cat.icon || cat.name.toLowerCase();
            const Icon = catIcon[key] ?? Code2;
            const color = catColor[key] ?? "text-blue-600 dark:text-cyan-400";
            const list = skills.filter(sk => sk.category_id === cat.id);
            return (
              <motion.div key={cat.id}
                initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: ci * 0.1, duration: 0.8 }} viewport={{ once: true }}
              >
                <Card className="p-4 sm:p-6 lg:p-8 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-gray-200 dark:border-gray-700 hover:shadow-xl hover:border-blue-300 dark:hover:border-cyan-400 transition-all duration-300 h-full">
                  <CardHeader className="pb-4 sm:pb-6 text-center lg:text-left">
                    <CardTitle className="flex items-center justify-center lg:justify-start gap-2 sm:gap-3 text-xl sm:text-2xl">
                      <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${color}`} />
                      <span className="text-gray-800 dark:text-gray-100">{cat.name.charAt(0).toUpperCase() + cat.name.slice(1)}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4 sm:space-y-6">
                      {list.map((skill, i) => (
                        <motion.div key={skill.id}
                          initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1, duration: 0.6 }} viewport={{ once: true }} className="group"
                        >
                          <div className="flex items-center gap-2 sm:gap-3 mb-2">
                            <div className="p-1.5 sm:p-2 rounded-lg bg-gray-100 dark:bg-gray-700 group-hover:bg-blue-100 dark:group-hover:bg-gray-600 transition-colors duration-300 text-gray-600 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-cyan-400">
                              {(skill as Skill).icon_name
                                ? <IconPreview library={(skill as Skill).icon_library} name={(skill as Skill).icon_name} className="w-4 h-4" />
                                : <Code2 className="w-4 h-4" />}
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between items-center">
                                <span className="font-medium text-gray-700 dark:text-gray-200 text-sm sm:text-base">{skill.name}</span>
                                <span className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">{skill.level}%</span>
                              </div>
                            </div>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 sm:h-2 ml-8 sm:ml-11">
                            <motion.div
                              className="bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-500 dark:to-purple-500 h-1.5 sm:h-2 rounded-full"
                              initial={{ width: 0 }} whileInView={{ width: `${skill.level}%` }}
                              transition={{ delay: i * 0.1 + 0.5, duration: 1, ease: "easeOut" }} viewport={{ once: true }}
                            />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
