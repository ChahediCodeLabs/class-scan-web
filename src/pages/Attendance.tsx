import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { database } from "@/lib/firebase";
import { ref as dbRef, onValue, update } from "firebase/database";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { ArrowLeft, Upload, Camera } from "lucide-react";
import { Student } from "@/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import PageHeader from "@/components/PageHeader";

const Attendance = () => {
  const { classId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [className, setClassName] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [classImage, setClassImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [attendanceResults, setAttendanceResults] = useState<Student[]>([]);

  useEffect(() => {
    if (!currentUser || !classId) return;

    const classRef = dbRef(database, `users/${currentUser.uid}/classes/${classId}`);
    onValue(classRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setClassName(data.name);
        if (data.students) {
          const studentList = Object.entries(data.students).map(([id, student]: [string, any]) => ({
            id,
            ...student,
          }));
          setStudents(studentList);
        }
      }
    });
  }, [currentUser, classId]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }
      setClassImage(file);
    }
  };

  const handleProcessAttendance = async () => {
    if (!classImage || !currentUser || !classId) {
      toast.error("Please select a class photo");
      return;
    }

    setLoading(true);
    try {
      // Compress + convert image to base64 (reduces payload size)
      const compressImage = (file: File, maxWidth = 1600, quality = 0.75) =>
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

      const imageBase64 = await compressImage(classImage);

      // Send to Flask API for face recognition
      const flaskApiUrl = "https://web-production-4718b1.up.railway.app";
      console.log("Flask API URL:", flaskApiUrl);
      console.log("Sending class image for processing");
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout
      
      const response = await fetch(`${flaskApiUrl}/process-attendance`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          classImageData: imageBase64,
          students: students.map(s => ({ 
            id: s.id, 
            name: s.name,
            encodings: s.encodings 
          }))
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      console.log("Response status:", response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error("API Error:", errorData);
        throw new Error(errorData.error || "Failed to process attendance");
      }

      const data = await response.json();
      console.log("Attendance response:", data);
      
      if (!data.success) {
        throw new Error(data.error || "Failed to process attendance");
      }

      // Map results back to students
      const results = students.map(student => {
        const result = data.results.find((r: any) => r.id === student.id);
        console.log(`Student ${student.name} - Found in results:`, !!result, `isAbsent: ${result?.isAbsent}`);
        return {
          ...student,
          isAbsent: result !== undefined ? result.isAbsent : true,
        };
      });
      console.log("Mapped results:", results);

      setAttendanceResults(results);

      // Update absence counts for absent students
      const updates: Array<Promise<any>> = [];
      const resultsWithNewTotals = results.map((student) => ({ ...student }));

      results.forEach((student, idx) => {
        if (student.isAbsent) {
          // Normalize current totalAbsences value which might be stored incorrectly in some DBs
          const current =
            typeof student.totalAbsences === "number"
              ? student.totalAbsences
              : student.totalAbsences && typeof (student.totalAbsences as any).TotalAbsences === "number"
              ? (student.totalAbsences as any).TotalAbsences
              : 0;

          const newTotal = current + 1;

          // Build a promise to update the student node (not the totalAbsences child path)
          const studentPath = `users/${currentUser.uid}/classes/${classId}/students/${student.id}`;
          console.log(`Marking ${student.name} as absent. Current: ${current}, New total: ${newTotal}`);
          updates.push(update(dbRef(database, studentPath), { totalAbsences: newTotal }));

          // Update local copy so UI reflects new totals immediately after DB update
          resultsWithNewTotals[idx].totalAbsences = newTotal;
        }
      });

      if (updates.length > 0) {
        console.log("Updating absences in database...");
        await Promise.all(updates);
        console.log("Absences updated successfully");
        // Apply updated totals to UI
        setAttendanceResults(resultsWithNewTotals);
      } else {
        console.log("No absences to update");
      }

      toast.success("Attendance processed successfully!");
    } catch (error: any) {
      if (error.name === 'AbortError') {
        toast.error("Request timeout - Flask API took too long to respond");
      } else {
        toast.error(error.message || "Failed to process attendance");
      }
      console.error("Full error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/5">
      <PageHeader showLogout />
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate(`/class/${classId}`)}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Take Attendance</h1>
              <p className="text-sm text-muted-foreground">{className}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="shadow-lg mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="w-5 h-5" />
              Upload Class Photo
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              <Input
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="cursor-pointer"
              />
              {classImage && (
                <div className="mt-4">
                  <img
                    src={URL.createObjectURL(classImage)}
                    alt="Class preview"
                    className="max-h-64 mx-auto rounded-lg"
                  />
                  <p className="text-sm text-muted-foreground mt-2">{classImage.name}</p>
                </div>
              )}
            </div>
            <Button
              onClick={handleProcessAttendance}
              className="w-full"
              size="lg"
              disabled={!classImage || loading}
            >
              {loading ? "Processing..." : "Process Attendance"}
            </Button>
          </CardContent>
        </Card>

        {attendanceResults.length > 0 && (
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Attendance Results</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total Absences</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {attendanceResults.map((student) => (
                    <TableRow
                      key={student.id}
                      className={student.isAbsent ? "bg-destructive/10" : "bg-success/10"}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={student.imageData || student.imageUrl} alt={student.name} />
                            <AvatarFallback>{student.name[0]}</AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{student.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            student.isAbsent
                              ? "bg-destructive text-destructive-foreground"
                              : "bg-success text-success-foreground"
                          }`}
                        >
                          {student.isAbsent ? "Absent" : "Present"}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {student.totalAbsences || 0}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};

export default Attendance;
