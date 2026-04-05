import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { database } from "@/lib/firebase";
import { ref, onValue, push, remove, update } from "firebase/database";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Users, Camera, Trash2, Edit } from "lucide-react";
import { Class } from "@/types";
import PageHeader from "@/components/PageHeader";

const Dashboard = () => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [newClassName, setNewClassName] = useState("");
  const [editingClass, setEditingClass] = useState<{ id: string; name: string } | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) return;

    const classesRef = ref(database, `users/${currentUser.uid}/classes`);
    const unsubscribe = onValue(classesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const classList = Object.entries(data).map(([id, cls]: [string, any]) => ({
          id,
          name: cls.name,
          studentCount: cls.students ? Object.keys(cls.students).length : 0,
          createdAt: cls.createdAt,
        }));
        setClasses(classList);
      } else {
        setClasses([]);
      }
    });

    return () => unsubscribe();
  }, [currentUser]);

  const handleAddClass = async () => {
    if (!newClassName.trim() || !currentUser) return;

    try {
      const classesRef = ref(database, `users/${currentUser.uid}/classes`);
      await push(classesRef, {
        name: newClassName,
        createdAt: Date.now(),
        students: {},
      });
      toast.success("Class created successfully!");
      setNewClassName("");
      setIsDialogOpen(false);
    } catch (error: any) {
      toast.error("Failed to create class");
    }
  };

  const handleUpdateClass = async () => {
    if (!editingClass || !editingClass.name.trim() || !currentUser) return;

    try {
      const classRef = ref(database, `users/${currentUser.uid}/classes/${editingClass.id}`);
      await update(classRef, { name: editingClass.name });
      toast.success("Class renamed successfully!");
      setEditingClass(null);
    } catch (error: any) {
      toast.error("Failed to rename class");
    }
  };

  const handleDeleteClass = async (classId: string) => {
    if (!currentUser) return;
    if (!confirm("Are you sure you want to delete this class? This action cannot be undone.")) return;

    try {
      const classRef = ref(database, `users/${currentUser.uid}/classes/${classId}`);
      await remove(classRef);
      toast.success("Class deleted successfully!");
    } catch (error: any) {
      toast.error("Failed to delete class");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/5">
      <PageHeader showLogout />
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="bg-primary rounded-xl p-2">
              <Camera className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">ClassScan</h1>
              <p className="text-sm text-muted-foreground">{currentUser?.email}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">My Classes</h2>
            <p className="text-muted-foreground">Manage your classes and track attendance</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="shadow-lg">
                <Plus className="w-5 h-5 mr-2" />
                Add Class
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Class</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <Input
                  placeholder="Class name (e.g., Math 101)"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddClass()}
                />
                <Button onClick={handleAddClass} className="w-full">
                  Create Class
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {classes.length === 0 ? (
          <Card className="shadow-lg">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Users className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No classes yet</h3>
              <p className="text-muted-foreground mb-4">Create your first class to get started</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map((cls) => (
              <Card
                key={cls.id}
                className="shadow-lg hover:shadow-xl transition-all cursor-pointer group"
                onClick={() => navigate(`/class/${cls.id}`)}
              >
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    {editingClass?.id === cls.id ? (
                      <Input
                        value={editingClass.name}
                        onChange={(e) => setEditingClass({ ...editingClass, name: e.target.value })}
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => {
                          e.stopPropagation();
                          if (e.key === "Enter") handleUpdateClass();
                          if (e.key === "Escape") setEditingClass(null);
                        }}
                        onBlur={handleUpdateClass}
                        autoFocus
                        className="text-lg font-bold"
                      />
                    ) : (
                      <span>{cls.name}</span>
                    )}
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingClass({ id: cls.id, name: cls.name });
                        }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteClass(cls.id);
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </CardTitle>
                  <CardDescription>
                    {cls.studentCount} student{cls.studentCount !== 1 ? "s" : ""}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Users className="w-4 h-4 mr-2" />
                    Created {new Date(cls.createdAt).toLocaleDateString()}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
