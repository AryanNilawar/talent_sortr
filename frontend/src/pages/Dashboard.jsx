import React, { useState, useEffect } from "react";
import axios from "axios";
import DeleteIcon from '@mui/icons-material/Delete';
import {
  Box,
  MenuItem,
  Container,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TextField,
  Button,
  TableCell,
  IconButton,
  Paper,
  Typography,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import DownloadIcon from "@mui/icons-material/Download";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditIcon from "@mui/icons-material/Edit";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";

// Styled Table Container
const StyledTableContainer = styled(Paper)(({ theme }) => ({
  marginTop: theme.spacing(4),
  overflowX: "auto",
  padding: theme.spacing(2),
  borderRadius: "16px",
}));

const Dashboard = () => {
  const [resumes, setResumes] = useState([]);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [selectedResume, setSelectedResume] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [salarySort, setSalarySort] = useState(""); // "highToLow" or "lowToHigh"
  const [noticeSort, setNoticeSort] = useState(""); // "shortest" or "longest"
  const [experienceSort, setExperienceSort] = useState(""); // "highToLow" or "lowToHigh"
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [resumeToDelete, setResumeToDelete] = useState(null);

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/resumes"); // your backend URL
        setResumes(res.data);
      } catch (err) {
        console.error("Error fetching resumes:", err);
      }
    };

    fetchResumes();
  }, []);

  // Prepare displayed resumes
  let displayedResumes = [...resumes];

  // Apply search
  displayedResumes = displayedResumes.filter((res) => {
    if (searchText === "") return true;

    const nameMatch = res.candidateName?.toLowerCase().includes(searchText.toLowerCase());
    const emailMatch = res.email?.toLowerCase().includes(searchText.toLowerCase());
    const skillsMatch = res.skills?.join(", ").toLowerCase().includes(searchText.toLowerCase());

    return nameMatch || emailMatch || skillsMatch;
  });


  // Salary sorting
  if (salarySort) {
    displayedResumes.sort((a, b) => {
      const aSalary = parseFloat(a.salary);
      const bSalary = parseFloat(b.salary);
      return salarySort === "highToLow" ? bSalary - aSalary : aSalary - bSalary;
    });
  }

  // Experience sorting
  if (experienceSort) {
    displayedResumes.sort((a, b) =>
      experienceSort === "highToLow" ? b.experience - a.experience : a.experience - b.experience
    );
  }

  // Notice period sorting
  if (noticeSort) {
    const noticeOrder = { Immediate: 0, "30 days": 30, "2 months": 60, "3 months": 90 };
    displayedResumes.sort((a, b) => {
      const aNotice = noticeOrder[a.noticePeriod] ?? 999;
      const bNotice = noticeOrder[b.noticePeriod] ?? 999;
      return noticeSort === "shortest" ? aNotice - bNotice : bNotice - aNotice;
    });
  }

  const handleAddExtraInfo = (id) => {
    const resume = resumes.find((r) => r._id === id);
    const extraInfo = prompt("Enter extra info for " + resume.clientName);
    if (extraInfo) {
      resume.comments += ` | ${extraInfo}`;
      setResumes([...resumes]);
    }
  };

  const handleEditResume = (id) => {
    const resume = resumes.find((r) => r._id === id);
    setSelectedResume({ ...resume });
    setOpenEditModal(true);
  };

  const handleModalChange = (field) => (e) => {
    setSelectedResume((prev) => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  const handleSaveModal = async () => {
    try {
      // Send updated resume to backend
      const response = await axios.put(`http://localhost:5000/api/resumes/${selectedResume._id}`, selectedResume);

      // Update local state with response from backend
      setResumes(resumes.map(r => r._id === selectedResume._id ? response.data : r));
      setOpenEditModal(false);
      setSelectedResume(null);
    } catch (err) {
      console.error("Failed to update resume:", err);
      alert("Failed to update resume. Try again.");
    }
  };

  const handleDeleteResume = async (id) => {
    if (window.confirm("Are you sure you want to delete this resume?")) {
      try {
        // Send DELETE request to backend
        console.log("Deleting resume ID:", resumeToDelete._id);
        await axios.delete(`http://localhost:5000/api/resumes/${id}`);

        // Remove from frontend state
        setResumes(resumes.filter((r) => r._id !== id));
      } catch (err) {
        console.error("Error deleting resume:", err);
        alert("Failed to delete resume. Try again.");
      }
    }
  };

  return (
    <>
      <Container maxWidth="lg">
        <Typography variant="h4" sx={{ mt: 4, fontWeight: 700, textAlign: "center" }}>
          Resume Dashboard
        </Typography>

        <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
          {/* Search */}
          <TextField
            label="Search by Name or Skillset"
            variant="outlined"
            size="small"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            sx={{ flex: 1, minWidth: 250 }}
          />

          {/* Salary Sort */}
          <TextField
            select
            label="Sort Salary"
            value={salarySort}
            onChange={(e) => setSalarySort(e.target.value)}
            size="small"
            sx={{ width: 150 }}
          >
            <MenuItem value="">None</MenuItem>
            <MenuItem value="highToLow">High to Low</MenuItem>
            <MenuItem value="lowToHigh">Low to High</MenuItem>
          </TextField>

          <TextField
            select
            label="Sort Experience"
            value={experienceSort}
            onChange={(e) => setExperienceSort(e.target.value)}
            size="small"
            sx={{ width: 150 }}
          >
            <MenuItem value="">None</MenuItem>
            <MenuItem value="highToLow">High to Low</MenuItem>
            <MenuItem value="lowToHigh">Low to High</MenuItem>
          </TextField>


          {/* Notice Period Sort */}
          <TextField
            select
            label="Sort Notice Period"
            value={noticeSort}
            onChange={(e) => setNoticeSort(e.target.value)}
            size="small"
            sx={{ width: 150 }}
          >
            <MenuItem value="">None</MenuItem>
            <MenuItem value="shortest">Shortest to Longest</MenuItem>
            <MenuItem value="longest">Longest to Shortest</MenuItem>
          </TextField>
        </Box>

        <StyledTableContainer>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>Employee Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Salary</TableCell>
                <TableCell>Experience</TableCell>
                <TableCell>Skillset</TableCell>
                <TableCell>Notice Period</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Comments</TableCell>
                <TableCell>Resume</TableCell>
                <TableCell>Consultant</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {displayedResumes.map((res) => (
                <TableRow key={res._id} hover>
                  <TableCell>{res.candidateName}</TableCell>
                  <TableCell>{res.email}</TableCell>
                  <TableCell>{res.contact}</TableCell>
                  <TableCell>{res.salary}</TableCell>
                  <TableCell>{res.experience}</TableCell>
                  <TableCell>{res.skills ? res.skills.join(", ") : ""}</TableCell>
                  <TableCell>{res.noticePeriod}</TableCell>
                  <TableCell>{res.status}</TableCell>
                  <TableCell>{res.comments}</TableCell>
                  <TableCell>
                    {res.fileId ? (
                      <IconButton
                        color="primary"
                        onClick={async () => {
                          try {
                            // Use resume _id instead of fileId
                            const response = await axios.get(
                              `http://localhost:5000/api/resumes/download/${res._id}`,
                              { responseType: "blob" } // important for binary files
                            );

                            // Create blob URL and trigger download
                            const url = window.URL.createObjectURL(new Blob([response.data]));
                            const link = document.createElement("a");
                            link.href = url;
                            link.setAttribute("download", `${res.candidateName}-resume.pdf`);
                            document.body.appendChild(link);
                            link.click();
                            link.remove();
                          } catch (err) {
                            console.error("Failed to download file:", err);
                            alert("Failed to download resume.");
                          }
                        }}
                      >
                        <DownloadIcon />
                      </IconButton>
                    ) : (
                      <Typography variant="caption">No file</Typography>
                    )}

                  </TableCell>


                  <TableCell>{res.consultantName}</TableCell>
                  <TableCell>
                    <IconButton color="success" onClick={() => handleAddExtraInfo(res._id)}>
                      <AddCircleOutlineIcon />
                    </IconButton>
                    <IconButton color="primary" onClick={() => handleEditResume(res._id)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" onClick={() => {
                      setResumeToDelete(res);
                      setOpenDeleteModal(true);
                    }}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </StyledTableContainer>
      </Container>

      {/* Edit Modal */}
      <Dialog open={openEditModal} onClose={() => setOpenEditModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Resume</DialogTitle>
        <DialogContent dividers>
          <TextField
            label="Employee Name"
            fullWidth
            value={selectedResume?.candidateName || ""}
            onChange={handleModalChange("candidateName")}
            sx={{ mb: 2 }}
          />
          <TextField
            label="Email"
            fullWidth
            value={selectedResume?.email || ""}
            onChange={handleModalChange("email")}
            sx={{ mb: 2 }}
          />
          <TextField
            label="Phone"
            fullWidth
            value={selectedResume?.contact || ""}
            onChange={handleModalChange("contact")}
            sx={{ mb: 2 }}
          />
          <TextField
            label="Salary"
            fullWidth
            value={selectedResume?.salary || ""}
            onChange={handleModalChange("salary")}
            sx={{ mb: 2 }}
          />
          <TextField
            label="Experience"
            fullWidth
            value={selectedResume?.experience || ""}
            onChange={handleModalChange("experience")}
            sx={{ mb: 2 }}
          />
          <TextField
            label="Skillset"
            fullWidth
            value={
              Array.isArray(selectedResume?.skills)
                ? selectedResume.skills.join(", ")
                : selectedResume?.skills || ""
            }
            onChange={(e) =>
              setSelectedResume((prev) => ({
                ...prev,
                skills: e.target.value.split(",").map((skill) => skill.trim()),
              }))
            }
            sx={{ mb: 2 }}
          />

          <TextField
            label="Notice Period"
            fullWidth
            value={selectedResume?.noticePeriod || ""}
            onChange={handleModalChange("noticePeriod")}
            sx={{ mb: 2 }}
          />
          <TextField
            label="Status"
            fullWidth
            value={selectedResume?.status || ""}
            onChange={handleModalChange("status")}
            sx={{ mb: 2 }}
          />
          <TextField
            label="Comments"
            fullWidth
            multiline
            rows={3}
            value={selectedResume?.comments || ""}
            onChange={handleModalChange("comments")}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEditModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveModal}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3, p: 2 }
        }}
        BackdropProps={{
          sx: { backdropFilter: "blur(5px)", backgroundColor: "rgba(0,0,0,0.3)" }
        }}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete <strong>{resumeToDelete?.candidateName}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteModal(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={async () => {
              try {
                console.log("Deleting resume ID:", resumeToDelete._id);
                await axios.delete(`http://localhost:5000/api/resumes/${resumeToDelete._id}`);
                setResumes(resumes.filter(r => r._id !== resumeToDelete._id));
                setOpenDeleteModal(false);
                setResumeToDelete(null);
              } catch (err) {
                console.error(err);
                alert("Failed to delete resume!");
              }
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default Dashboard;