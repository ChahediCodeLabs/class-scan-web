import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { database } from "@/lib/firebase";
import { ref as dbRef, onValue, push, remove } from "firebase/database";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { ArrowLeft, Plus, Upload, UserPlus, Camera, Trash2, Edit2 } from "lucide-react";
import { Student } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import PageHeader from "@/components/PageHeader";

const ClassDetail = () => {
  const { classId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [className, setClassName] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentImage, setNewStudentImage] = useState<File | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Reset form when dialog closes
    if (!isAddDialogOpen) {
      setNewStudentName("");
      setNewStudentImage(null);
    }
  }, [isAddDialogOpen]);

  useEffect(() => {
    if (!currentUser || !classId) return;

    try {
      // Get class name
      const classRef = dbRef(database, `users/${currentUser.uid}/classes/${classId}`);
      onValue(classRef, (snapshot) => {
        const data = snapshot.val();
        if (data) setClassName(data.name);
      });

      // Get students
      const studentsRef = dbRef(database, `users/${currentUser.uid}/classes/${classId}/students`);
      const unsubscribe = onValue(studentsRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const studentList = Object.entries(data).map(([id, student]: [string, any]) => {
              // Normalize totalAbsences value in case DB has nested structure from previous runs
              let totalAbsences = 0;
              if (typeof student.totalAbsences === 'number') {
                totalAbsences = student.totalAbsences;
              } else if (student.totalAbsences && typeof student.totalAbsences.TotalAbsences === 'number') {
                totalAbsences = student.totalAbsences.TotalAbsences;
              }

              return {
                id,
                ...student,
                totalAbsences,
              };
            });
          setStudents(studentList);
        } else {
          setStudents([]);
        }
      });

      return () => unsubscribe();
    } catch (error) {
      console.error("Error loading class data:", error);
      toast.error("Failed to load class data");
    }
  }, [currentUser, classId]);

  const handleAddStudent = async () => {
    if (!newStudentName.trim() || !newStudentImage || !currentUser || !classId) {
      toast.error("Please provide student name and image");
      return;
    }

    setLoading(true);
    try {
      // Compress + convert image to base64 (reduces payload size)
      const compressImage = (file: File, maxWidth = 1200, quality = 0.8) =>
        new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onerror = reject;
          reader.onload = async () => {
            try {
              const imgSrc = reader.result as string;
              const img = new Image();
              img.onload = () => {
                const ratio = img.width / img.height;
                const canvas = document.createElement('canvas');
                const w = Math.min(maxWidth, img.width);
                const h = Math.round(w / ratio);
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');
                if (!ctx) return reject(new Error('Canvas not supported'));
                ctx.drawImage(img, 0, 0, w, h);
                const dataUrl = canvas.toDataURL('image/jpeg', quality);
                resolve(dataUrl);
              };
              img.onerror = reject;
              img.src = imgSrc;
            } catch (err) {
              reject(err);
            }
          };
          reader.readAsDataURL(file);
        });

      const imageBase64 = await compressImage(newStudentImage);

      // Process image with Flask API to get encodings
      const flaskApiUrl = "https://web-production-4718b1.up.railway.app";
      console.log("Flask API URL:", flaskApiUrl);
      console.log("Sending image data length:", imageBase64.length);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
      
      const encodeResponse = await fetch(`${flaskApiUrl}/encode-student`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imageData: imageBase64,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      console.log("Response status:", encodeResponse.status);

      if (!encodeResponse.ok) {
        const errorData = await encodeResponse.json();
        console.error("API Error:", errorData);
        throw new Error(errorData.error || "Failed to encode student face");
      }

      const encodeData = await encodeResponse.json();
      console.log("Encode response:", encodeData);
      
      if (!encodeData.success) {
        throw new Error(encodeData.error || "Failed to process student image");
      }

      const encodings: number[] = encodeData.encodings;

      // Save student with base64 image to database
      const studentsRef = dbRef(database, `users/${currentUser.uid}/classes/${classId}/students`);
      await push(studentsRef, {
        name: newStudentName,
        imageData: imageBase64,
        encodings,
        totalAbsences: 0,
      });

      toast.success("Student added successfully!");
      setNewStudentName("");
      setNewStudentImage(null);
      setIsAddDialogOpen(false);
    } catch (error: any) {
      if (error.name === 'AbortError') {
        toast.error("Request timeout - Flask API took too long to respond");
      } else {
        toast.error(error.message || "Failed to add student");
      }
      console.error("Full error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStudent = async (student: Student) => {
    if (!currentUser || !classId) return;
    if (!confirm(`Are you sure you want to delete ${student.name}?`)) return;

    try {
      // Delete from database
      const studentRef = dbRef(database, `users/${currentUser.uid}/classes/${classId}/students/${student.id}`);
      await remove(studentRef);

      toast.success("Student deleted successfully!");
    } catch (error: any) {
      toast.error("Failed to delete student");
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }
      setNewStudentImage(file);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/5">
      <PageHeader showLogout />
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{className}</h1>
              <p className="text-sm text-muted-foreground">{students.length} students</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
            // Prevent closing while loading
            if (!loading) {
              setIsAddDialogOpen(open);
            }
          }}>
            <DialogTrigger asChild>
              <Button size="lg" className="flex-1 sm:flex-none">
                <UserPlus className="w-5 h-5 mr-2" />
                Add Student
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Student</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <Input
                  placeholder="Student name"
                  value={newStudentName}
                  onChange={(e: any) => setNewStudentName(e.target.value)}
                />
                <div>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="cursor-pointer"
                  />
                  {newStudentImage && (
                    <p className="text-sm text-muted-foreground mt-2">
                      Selected: {newStudentImage.name}
                    </p>
                  )}
                </div>
                <Button onClick={handleAddStudent} className="w-full" disabled={loading}>
                  {loading ? "Adding..." : "Add Student"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Button
            size="lg"
            variant="outline"
            className="flex-1 sm:flex-none"
            onClick={() => navigate(`/class/${classId}/attendance`)}
          >
            <Camera className="w-5 h-5 mr-2" />
            Take Attendance
          </Button>
        </div>

        {students.length === 0 ? (
          <Card className="shadow-lg">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <UserPlus className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No students yet</h3>
              <p className="text-muted-foreground mb-4">Add your first student to get started</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {students.map((student) => (
              <Card key={student.id} className="shadow-lg hover:shadow-xl transition-all group">
                <CardHeader>
                  <div className="flex items-start gap-4">
                    <Avatar className="w-16 h-16">
                      <AvatarImage src={student.imageData || student.imageUrl} alt={student.name} />
                      <AvatarFallback>{student.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <CardTitle className="text-lg">{student.name}</CardTitle>
                      <CardDescription>
                        Total absences: {student.totalAbsences || 0}
                      </CardDescription>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleDeleteStudent(student)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default ClassDetail;
