import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, ChevronRight } from "lucide-react";
import ProfileCard from "./ProfileCard";

const demoClasses = [
  { id: "1", name: "Mathematics 101", studentCount: 24 },
  { id: "2", name: "Physics Advanced", studentCount: 18 },
  { id: "3", name: "Computer Science", studentCount: 32 },
];

const demoStudents = [
  { name: "Alice Johnson", absences: 2, lastSeen: "Today", isAbsent: false },
  { name: "Bob Smith", absences: 5, lastSeen: "2 days ago", isAbsent: true },
  { name: "Charlie Brown", absences: 0, lastSeen: "Today", isAbsent: false },
  { name: "Diana Ross", absences: 3, lastSeen: "Yesterday", isAbsent: true },
  { name: "Edward Chen", absences: 1, lastSeen: "Today", isAbsent: false },
  { name: "Fiona Williams", absences: 4, lastSeen: "3 days ago", isAbsent: true },
];

const DemoGrid = () => {
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);

  const handleClassClick = (classId: string) => {
    setSelectedClass(classId);
    setShowResults(false);
    setTimeout(() => setShowResults(true), 500);
  };

  return (
    <section id="demo" className="py-20 md:py-32 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              See It In Action
            </span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Click on a class to see how attendance results are displayed
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* Class grid */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground mb-4">Your Classes</h3>
            <div className="grid gap-4">
              {demoClasses.map((cls, index) => (
                <motion.button
                  key={cls.id}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ scale: 1.02, x: 5 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleClassClick(cls.id)}
                  className={`w-full p-4 rounded-xl text-left transition-all duration-300 ${
                    selectedClass === cls.id
                      ? "bg-primary/20 border-2 border-primary"
                      : "bg-card/50 border border-primary/20 hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Users className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">{cls.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {cls.studentCount} students
                        </p>
                      </div>
                    </div>
                    <ChevronRight
                      className={`w-5 h-5 text-muted-foreground transition-transform ${
                        selectedClass === cls.id ? "rotate-90 text-primary" : ""
                      }`}
                    />
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Results panel */}
          <div className="relative">
            <AnimatePresence mode="wait">
              {selectedClass && showResults ? (
                <motion.div
                  key="results"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="p-6 rounded-2xl bg-card/50 backdrop-blur-sm border border-primary/20"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-foreground">
                      Attendance Results
                    </h3>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-green-500" />
                        Present
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-destructive" />
                        Absent
                      </span>
                    </div>
                  </div>

                  {/* Pronote-style table */}
                  <div className="rounded-xl overflow-hidden border border-primary/20">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-primary/10">
                          <th className="px-4 py-3 text-left text-sm font-medium text-foreground">
                            Student
                          </th>
                          <th className="px-4 py-3 text-center text-sm font-medium text-foreground">
                            Status
                          </th>
                          <th className="px-4 py-3 text-center text-sm font-medium text-foreground">
                            Total Absences
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {demoStudents.map((student, index) => (
                          <motion.tr
                            key={student.name}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3, delay: index * 0.05 }}
                            className={`border-t border-primary/10 ${
                              student.isAbsent ? "bg-destructive/10" : ""
                            }`}
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div
                                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                                    student.isAbsent
                                      ? "bg-destructive/20 text-destructive"
                                      : "bg-primary/20 text-primary"
                                  }`}
                                >
                                  {student.name[0]}
                                </div>
                                <span className="text-foreground text-sm">
                                  {student.name}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span
                                className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                                  student.isAbsent
                                    ? "bg-destructive/20 text-destructive"
                                    : "bg-green-500/20 text-green-500"
                                }`}
                              >
                                {student.isAbsent ? "Absent" : "Present"}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center text-sm text-muted-foreground">
                              {student.absences}
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Summary */}
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      Scanned at {new Date().toLocaleTimeString()}
                    </span>
                    <span className="text-primary font-medium">
                      3 absent / 6 total
                    </span>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-96 rounded-2xl border-2 border-dashed border-primary/20 flex items-center justify-center"
                >
                  <div className="text-center">
                    <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Select a class to view attendance results
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Floating student cards */}
        <div className="mt-16">
          <h3 className="text-lg font-semibold text-foreground text-center mb-8">
            Student Profiles
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {demoStudents.slice(0, 6).map((student, index) => (
              <ProfileCard
                key={student.name}
                name={student.name}
                absences={student.absences}
                lastSeen={student.lastSeen}
                isAbsent={student.isAbsent}
                index={index}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default DemoGrid;
