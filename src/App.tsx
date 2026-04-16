/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Hospital, 
  Bell, 
  CheckCircle2, 
  Hourglass, 
  CircleDot, 
  BriefcaseMedical, 
  Activity, 
  LineChart, 
  Plus, 
  LayoutDashboard, 
  Users, 
  ClipboardCheck, 
  BarChart3,
  Search,
  AlertCircle,
  Stethoscope,
  Microscope,
  Timer,
  ChevronRight,
  UserCircle
} from "lucide-react";

// Types
type Status = "Stable" | "Critical" | "Stable (Recovering)" | "Observation";
type Role = "Doctor" | "Nurse" | "Lab";
type TaskStatus = "Pending" | "In Progress" | "Completed" | "Delayed";
type Priority = "Low" | "Medium" | "High";

interface Patient {
  id: string;
  name: string;
  room: string;
  mrn: string;
  status: Status;
  vitals: string;
}

interface Task {
  id: string;
  patientId: string;
  title: string;
  priority: Priority;
  assignedRole: Role;
  status: TaskStatus;
  createdAt: number;
  startedAt?: number;
  completedAt?: number;
}

interface TimelineEntry {
  id: string;
  patientId: string;
  message: string;
  timestamp: number;
  type: "created" | "started" | "completed" | "delayed";
}

interface AppNotification {
  id: string;
  message: string;
  timestamp: number;
  read: boolean;
  type: "info" | "success" | "warning" | "error";
}

// Mock Data
const INITIAL_PATIENTS: Patient[] = [
  { id: "1", name: "John Doe", room: "302", mrn: "#882-9910", status: "Stable", vitals: "98.6°F" },
  { id: "2", name: "Sarah Smith", room: "215", mrn: "#882-9911", status: "Critical", vitals: "101.2°F" },
  { id: "3", name: "Robert Wilson", room: "404", mrn: "#882-9912", status: "Observation", vitals: "99.1°F" },
];

const INITIAL_TASKS: Task[] = [
  { id: "t1", patientId: "1", title: "Blood Test", priority: "Medium", assignedRole: "Lab", status: "Pending", createdAt: Date.now() - 3600000 },
  { id: "t2", patientId: "1", title: "Administer Antibiotics", priority: "High", assignedRole: "Nurse", status: "Pending", createdAt: Date.now() - 1800000 },
];

export default function App() {
  const [role, setRole] = useState<Role>("Doctor");
  const [selectedPatientId, setSelectedPatientId] = useState<string>("1");
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [timeline, setTimeline] = useState<TimelineEntry[]>([
    { id: "e1", patientId: "1", message: "Patient Admitted", timestamp: Date.now() - 7200000, type: "completed" }
  ]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showCreateTask, setShowCreateTask] = useState(false);

  // Derived state
  const selectedPatient = useMemo(() => 
    INITIAL_PATIENTS.find(p => p.id === selectedPatientId)!, 
  [selectedPatientId]);

  const patientTasks = useMemo(() => 
    tasks.filter(t => t.patientId === selectedPatientId), 
  [tasks, selectedPatientId]);

  const patientTimeline = useMemo(() => 
    timeline.filter(e => e.patientId === selectedPatientId).sort((a, b) => b.timestamp - a.timestamp), 
  [timeline, selectedPatientId]);

  // Helper functions
  const addTimelineEntry = (patientId: string, message: string, type: TimelineEntry["type"]) => {
    setTimeline(prev => [
      { id: Math.random().toString(36).substr(2, 9), patientId, message, timestamp: Date.now(), type },
      ...prev
    ]);
  };

  const addNotification = (message: string, type: AppNotification["type"] = "info") => {
    setNotifications(prev => [
      { id: Date.now().toString(), message, timestamp: Date.now(), read: false, type },
      ...prev
    ]);
  };

  const createTask = (title: string, priority: Priority, assignedRole: Role) => {
    const newTask: Task = {
      id: "t" + Date.now(),
      patientId: selectedPatientId,
      title,
      priority,
      assignedRole,
      status: "Pending",
      createdAt: Date.now(),
    };
    setTasks(prev => [...prev, newTask]);
    addTimelineEntry(selectedPatientId, `${title} created by Doctor`, "created");
    addNotification(`New task assigned: ${title}`, "info");
    setShowCreateTask(false);
  };

  const updateTaskStatus = (taskId: string, newStatus: TaskStatus) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        let msg = "";
        let type: TimelineEntry["type"] = "completed";
        
        if (newStatus === "In Progress") {
          msg = `${t.title} started by ${t.assignedRole}`;
          type = "started";
        } else if (newStatus === "Completed") {
          msg = `${t.title} completed by ${t.assignedRole}`;
          type = "completed";
          addNotification(`Task completed: ${t.title}`, "success");
        }
        
        addTimelineEntry(t.patientId, msg, type);
        return { 
          ...t, 
          status: newStatus, 
          startedAt: newStatus === "In Progress" ? Date.now() : t.startedAt,
          completedAt: newStatus === "Completed" ? Date.now() : t.completedAt
        };
      }
      return t;
    }));
  };

  // Delay detection simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setTasks(prev => prev.map(t => {
        if (t.status === "Pending" && Date.now() - t.createdAt > 30000) { // 30 seconds threshold for demo
          if (t.status !== "Delayed") {
            addNotification(`Task Delayed: ${t.title}`, "error");
            addTimelineEntry(t.patientId, `${t.title} exceeded response threshold`, "delayed");
            return { ...t, status: "Delayed" };
          }
        }
        return t;
      }));
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="fixed top-0 z-50 w-full bg-white border-b border-outline-variant/30 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Hospital className="text-primary-brand w-6 h-6" />
          <h1 className="text-xl font-bold tracking-tighter text-on-surface hidden sm:block">Clinical Architect</h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-6">
          {/* Role Switcher */}
          <div className="flex bg-surface-container rounded-sm p-1">
            {(["Doctor", "Nurse", "Lab"] as Role[]).map(r => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`px-3 py-1 text-[10px] font-bold uppercase transition-all rounded-sm ${role === r ? "bg-primary-brand text-white shadow-sm" : "text-outline hover:text-on-surface"}`}
              >
                {r}
              </button>
            ))}
          </div>

          <button className="relative p-2 rounded-full hover:bg-surface-container transition-colors">
            <Bell className="text-on-surface-variant w-5 h-5" />
            {notifications.some(n => !n.read) && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full ring-2 ring-white"></span>
            )}
          </button>

          <div className="flex items-center gap-2 pl-4 border-l border-outline-variant/30">
            <div className="w-8 h-8 rounded-full overflow-hidden bg-surface-container-highest">
              <img src="https://picsum.photos/seed/doctor/32/32" alt="Profile" referrerPolicy="no-referrer" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout Grid */}
      <div className="flex-1 pt-14 lg:pt-16 pb-20 lg:pb-0 flex flex-col lg:flex-row h-screen overflow-hidden">
        
        {/* Left: Patient List */}
        <aside className="w-full lg:w-72 bg-white border-r border-outline-variant/20 flex flex-col h-[30vh] lg:h-full">
          <div className="p-4 border-b border-outline-variant/10">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-outline" />
              <input 
                type="text" 
                placeholder="Search Patients..." 
                className="w-full bg-surface-container-low pl-10 pr-4 py-2 text-sm rounded-sm border-none focus:ring-1 focus:ring-primary-brand"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            <h3 className="text-[10px] font-bold text-outline uppercase tracking-widest px-2 py-1">All Patients</h3>
            {INITIAL_PATIENTS.map(p => (
              <button
                key={p.id}
                onClick={() => setSelectedPatientId(p.id)}
                className={`w-full text-left p-3 rounded-sm transition-all flex items-center justify-between group
                  ${selectedPatientId === p.id ? "bg-primary-brand/5 border border-primary-brand/20" : "hover:bg-surface-container"}
                `}
              >
                <div>
                  <div className={`font-bold text-sm ${selectedPatientId === p.id ? "text-primary-brand" : "text-on-surface"}`}>
                    {p.name}
                  </div>
                  <div className="text-[10px] text-outline font-medium">Room {p.room} • {p.mrn}</div>
                </div>
                {selectedPatientId === p.id && <ChevronRight className="w-4 h-4 text-primary-brand" />}
              </button>
            ))}
          </div>
        </aside>

        {/* Center: Hero & Timeline */}
        <main className="flex-1 flex flex-col min-w-0 bg-background overflow-y-auto">
          {/* Patient Hero */}
          <div className="p-6 bg-white border-b border-outline-variant/20">
            <div className="flex flex-col sm:flex-row items-start justify-between gap-4 mb-6">
              <div>
                <span className="inline-block px-2 py-0.5 bg-surface-container-highest text-[9px] font-bold uppercase tracking-widest rounded-sm mb-2">Patient Dashboard</span>
                <h2 className="text-3xl font-black text-on-surface tracking-tighter">{selectedPatient.name}</h2>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs font-semibold text-outline">MRN {selectedPatient.mrn}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase ${
                    selectedPatient.status === 'Critical' ? "bg-error-container text-on-error-container" : "bg-primary-brand/10 text-primary-brand"
                  }`}>
                    {selectedPatient.status}
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <div className="text-right px-4 py-2 bg-surface-container-low rounded-sm">
                  <div className="text-[9px] font-bold text-outline uppercase">Room</div>
                  <div className="text-sm font-black text-on-surface">{selectedPatient.room}</div>
                </div>
                <div className="text-right px-4 py-2 bg-surface-container-low rounded-sm">
                  <div className="text-[9px] font-bold text-outline uppercase">Vitals</div>
                  <div className="text-sm font-black text-on-surface">{selectedPatient.vitals}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 xl:grid-cols-2 gap-8">
            {/* Timeline Column */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-widest text-on-surface-variant flex items-center gap-2">
                  <Timer className="w-4 h-4" />
                  Clinical Timeline
                </h3>
              </div>
              
              <div className="relative pl-6 space-y-0 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-surface-container-highest">
                <AnimatePresence mode="popLayout">
                  {patientTimeline.map((entry) => (
                    <motion.div 
                      key={entry.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="relative pb-8 last:pb-0"
                    >
                      <div className={`absolute -left-1.5 top-1.5 w-3 h-3 rounded-full border-2 border-white z-10
                        ${entry.type === 'completed' ? "bg-primary-brand" : 
                          entry.type === 'started' ? "bg-tertiary-container" : 
                          entry.type === 'delayed' ? "bg-error" : "bg-outline"}
                      `} />
                      <div className="bg-white p-4 rounded-sm shadow-sm border border-outline-variant/30">
                        <div className="flex justify-between items-start mb-1">
                          <span className={`text-[10px] font-black uppercase tracking-tighter ${
                            entry.type === 'delayed' ? "text-error" : 
                            entry.type === 'completed' ? "text-primary-brand" : "text-outline"
                          }`}>
                            {entry.type}
                          </span>
                          <span className="text-[10px] text-outline font-medium">
                            {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-on-surface">{entry.message}</p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {patientTimeline.length === 0 && (
                  <div className="text-center py-12 text-outline italic text-sm">No activity recorded for this patient.</div>
                )}
              </div>
            </div>

            {/* Task Panel Column (On Mobile/Tablet this stacks, but on Large it's center-right) */}
            <div className="space-y-6">
               <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-widest text-on-surface-variant flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4" />
                    Active Tasks
                  </h3>
                  {role === "Doctor" && (
                    <button 
                      onClick={() => setShowCreateTask(true)}
                      className="text-[10px] font-bold text-primary-brand flex items-center gap-1 hover:underline"
                    >
                      <Plus className="w-3 h-3" /> New Task
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  <AnimatePresence mode="popLayout">
                    {patientTasks.map(task => {
                      const isAssignedToUser = role === task.assignedRole || role === "Doctor";
                      return (
                        <motion.div 
                          key={task.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`bg-white p-4 rounded-sm border shadow-sm transition-all
                            ${task.status === 'Delayed' ? "border-error/30 ring-1 ring-error/5" : "border-outline-variant/30"}
                            ${task.status === 'Completed' ? "opacity-60 bg-surface-container-low" : ""}
                          `}
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex gap-3">
                              <div className={`p-2 rounded-sm ${
                                task.assignedRole === 'Nurse' ? "bg-primary-brand/10 text-primary-brand" : "bg-tertiary-container/10 text-tertiary-container"
                              }`}>
                                {task.assignedRole === 'Nurse' ? <Stethoscope className="w-4 h-4" /> : <Microscope className="w-4 h-4" />}
                              </div>
                              <div>
                                <h4 className="text-sm font-bold text-on-surface">{task.title}</h4>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className={`text-[9px] font-black uppercase px-1 rounded-xs ${
                                    task.priority === 'High' ? "bg-error-container text-on-error-container" : 
                                    task.priority === 'Medium' ? "bg-tertiary-container/20 text-on-tertiary-container" : 
                                    "bg-surface-container-highest text-outline"
                                  }`}>
                                    {task.priority}
                                  </span>
                                  <span className="text-[10px] text-outline font-medium">{task.assignedRole} Unit</span>
                                </div>
                              </div>
                            </div>
                            <div className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-sm ${
                              task.status === 'Completed' ? "bg-green-100 text-green-700" :
                              task.status === 'In Progress' ? "bg-tertiary-fixed text-tertiary" :
                              task.status === 'Delayed' ? "bg-error text-white" : "bg-surface-container-highest text-outline"
                            }`}>
                              {task.status}
                            </div>
                          </div>

                          {task.status !== 'Completed' && (role === task.assignedRole || role === "Doctor") && (
                            <div className="flex gap-2 mt-4">
                              {task.status === 'Pending' || task.status === 'Delayed' ? (
                                <button 
                                  onClick={() => updateTaskStatus(task.id, 'In Progress')}
                                  className="flex-1 py-1.5 bg-on-surface text-white text-[10px] font-bold uppercase tracking-widest rounded-sm"
                                >
                                  Start Task
                                </button>
                              ) : (
                                <button 
                                  onClick={() => updateTaskStatus(task.id, 'Completed')}
                                  className="flex-1 py-1.5 bg-primary-brand text-white text-[10px] font-bold uppercase tracking-widest rounded-sm"
                                >
                                  Mark Complete
                                </button>
                              )}
                            </div>
                          )}
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                  {patientTasks.length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed border-outline-variant/20 rounded-sm">
                      <p className="text-xs text-outline font-medium">No active tasks for this patient.</p>
                      {role === "Doctor" && (
                        <button onClick={() => setShowCreateTask(true)} className="mt-2 text-[10px] font-bold text-primary-brand uppercase tracking-widest">
                          + Create First Task
                        </button>
                      )}
                    </div>
                  )}
                </div>
            </div>
          </div>
        </main>
      </div>

      {/* Create Task Modal Overlay */}
      <AnimatePresence>
        {showCreateTask && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-on-surface/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-sm shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-outline-variant/10 flex justify-between items-center">
                <h3 className="text-lg font-black tracking-tight text-on-surface">New Clinical Task</h3>
                <button onClick={() => setShowCreateTask(false)} className="text-outline hover:text-on-surface">×</button>
              </div>
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  createTask(
                    fd.get("title") as string,
                    fd.get("priority") as Priority,
                    fd.get("role") as Role
                  );
                }}
                className="p-6 space-y-4"
              >
                <div>
                  <label className="block text-[10px] font-bold uppercase text-outline mb-1">Task Title</label>
                  <input name="title" required placeholder="e.g. Chest X-Ray" className="w-full border-outline-variant/30 rounded-sm p-3 text-sm focus:ring-primary-brand focus:border-primary-brand" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-outline mb-1">Priority</label>
                    <select name="priority" className="w-full border-outline-variant/30 rounded-sm p-3 text-sm">
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-outline mb-1">Assign Unit</label>
                    <select name="role" className="w-full border-outline-variant/30 rounded-sm p-3 text-sm">
                      <option value="Nurse">Nursing</option>
                      <option value="Lab">Laboratory</option>
                      <option value="Doctor">Medical Staff</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="w-full py-4 bg-primary-brand text-white font-black uppercase tracking-widest text-xs rounded-sm shadow-lg active:scale-[0.98] transition-transform">
                  Dispatch Task
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Notifications Feed (Mobile/Global) */}
      <div className="fixed bottom-24 right-6 left-6 md:left-auto md:w-80 space-y-2 pointer-events-none z-[80]">
        <AnimatePresence>
          {notifications.filter(n => !n.read).slice(0, 3).map(n => (
            <motion.div 
              key={n.id}
              initial={{ y: 20, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ opacity: 0, x: 20 }}
              className={`p-3 rounded-sm shadow-xl flex items-center gap-3 border-l-4 pointer-events-auto bg-white
                ${n.type === 'error' ? "border-error" : n.type === 'success' ? "border-green-500" : "border-primary-brand"}
              `}
            >
              {n.type === 'error' && <AlertCircle className="w-4 h-4 text-error shrink-0" />}
              {n.type === 'success' && <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />}
              {(n.type === 'info' || n.type === 'warning') && <Bell className="w-4 h-4 text-primary-brand shrink-0" />}
              <span className="text-[10px] font-bold text-on-surface line-clamp-2">{n.message}</span>
              <button 
                onClick={() => setNotifications(prev => prev.map(notif => notif.id === n.id ? {...notif, read: true} : notif))}
                className="ml-auto text-outline hover:text-on-surface px-1"
              >
                ×
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Bottom FAB (Doctor only) */}
      {role === "Doctor" && (
        <motion.button 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setShowCreateTask(true)}
          className="lg:hidden fixed bottom-24 right-6 w-14 h-14 bg-primary-brand text-white rounded-full shadow-2xl flex items-center justify-center z-[70]"
        >
          <Plus className="w-7 h-7" />
        </motion.button>
      )}

      {/* Mobile Footer Area Placeholder */}
      <footer className="lg:hidden fixed bottom-0 w-full bg-white border-t border-outline-variant/20 px-6 py-4 flex justify-between items-center z-50">
        <div className="flex flex-col items-center">
          <Users className="w-5 h-5 text-primary-brand" />
          <span className="text-[9px] font-black uppercase text-primary-brand mt-1">Patients</span>
        </div>
        <div className="flex flex-col items-center opacity-40">
          <ClipboardCheck className="w-5 h-5" />
          <span className="text-[9px] font-black uppercase mt-1">My Tasks</span>
        </div>
        <div className="flex flex-col items-center opacity-40">
          <BarChart3 className="w-5 h-5" />
          <span className="text-[9px] font-black uppercase mt-1">Status</span>
        </div>
      </footer>
    </div>
  );
}


