import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Modal from "react-modal";
import { FaPlus } from "react-icons/fa";
import { toast } from "react-toastify";
import { useSelector, useDispatch } from "react-redux";
import { getTicket, reset, closeTicket } from "../features/ticket/ticketSlice";
import { getNotes, createNote, reset as notesReset } from "../features/note/noteSlice";
import Spinner from "./components/Spinner";
import { BackButton } from "./components/BackButton";
import NoteItem from "./components/NoteItem";
import axios from "axios"; // ✅ Added

const customStyle = {
  content: {
    width: "600px",
    top: "50%",
    left: "50%",
    right: "auto",
    bottom: "auto",
    marginRight: "-50",
    transform: "translate(-50%, -50%)",
    position: "relative",
  },
};

Modal.setAppElement("#root");

const Ticket = () => {
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [noteText, setNoteText] = useState("");

  // ✅ Like feature states
  const [likesCount, setLikesCount] = useState(0);
  const [liked, setLiked] = useState(false);

  const { ticket, isLoading, isSuccess, isError, message } = useSelector(
    (state) => state.tickets
  );

  const { notes, isLoading: notesIsLoading } = useSelector(
    (state) => state.notes
  );

  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { ticketId } = useParams();

  // ✅ Fetch ticket + notes
  useEffect(() => {
    if (isError) {
      toast.error(message);
    }

    dispatch(getTicket(ticketId));
    dispatch(getNotes(ticketId));
  }, [dispatch, isError, message, ticketId]);

  // ✅ Update like count when ticket loads
  useEffect(() => {
    if (ticket && ticket.likes) {
      setLikesCount(ticket.likes.length);
    }
  }, [ticket]);

  // ✅ Like / Unlike handler
  const handleLike = async () => {
    try {
      const endpoint = liked
        ? `/api/tickets/${ticketId}/unlike`
        : `/api/tickets/${ticketId}/like`;

      const res = await axios.post(
        endpoint,
        {},
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      setLikesCount(res.data.likesCount);
      setLiked(!liked);
    } catch (error) {
      console.error(error.response?.data || error.message);
      toast.error("Unable to like this ticket");
    }
  };

  // ✅ Close ticket
  const onTicketClose = () => {
    dispatch(closeTicket(ticketId));
    toast.success("Ticket Closed");
    navigate("/tickets");
  };

  // ✅ Add note modal controls
  const openModal = () => setModalIsOpen(true);
  const closeModal = () => setModalIsOpen(false);

  // ✅ Create new note
  const onNoteSubmit = (e) => {
    e.preventDefault();
    dispatch(createNote({ noteText, ticketId }));
    setNoteText("");
    closeModal();
  };

  if (isLoading || notesIsLoading) {
    return <Spinner />;
  }

  if (isError) {
    return <h3>Something Went Wrong</h3>;
  }

  return (
    <div className="ticket-page">
      <header className="ticket-header">
        <BackButton url="/tickets" />
        <h2>
          Ticket ID: {ticket._id}
          <span className={`status status-${ticket.status}`}>
            {ticket.status}
          </span>
        </h2>
        <h3>
          Date Submitted:{" "}
          {ticket.createdAt
            ? new Date(ticket.createdAt).toLocaleString("en-US")
            : "No date available"}
        </h3>
        <h3>Product: {ticket.product}</h3>
        <hr />
        <div className="ticket-desc">
          <h3>Description of Issue</h3>
          <p>{ticket.description}</p>
        </div>

        {/* ✅ Like Button */}
        <div style={{ marginBottom: "1rem" }}>
          <button
            onClick={handleLike}
            className="btn btn-like"
            style={{
              backgroundColor: liked ? "#ff4b5c" : "#fff",
              color: liked ? "#fff" : "#ff4b5c",
              border: "1px solid #ff4b5c",
              cursor: "pointer",
              transition: "all 0.2s ease-in-out",
              padding: "6px 12px",
              borderRadius: "6px",
            }}
          >
            {liked ? "💔 Unlike" : "❤️ Like"} ({likesCount})
          </button>
        </div>

        <h2>Notes</h2>
      </header>

      {ticket.status !== "closed" && (
        <button onClick={openModal} className="btn">
          <FaPlus /> Add Note
        </button>
      )}

      <Modal
        isOpen={modalIsOpen}
        onRequestClose={closeModal}
        style={customStyle}
        contentLabel="Add Note"
      >
        <h2>Add Note</h2>
        <button className="btn-close" onClick={closeModal}>
          X
        </button>
        <form onSubmit={onNoteSubmit}>
          <div className="form-group">
            <textarea
              name="noteText"
              id="noteText"
              className="form-control"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
            ></textarea>
          </div>
          <div className="form-group">
            <button className="btn" type="submit">
              Submit
            </button>
          </div>
        </form>
      </Modal>

      {notes.map((note) => (
        <NoteItem key={note._id} note={note} />
      ))}

      {ticket.status !== "closed" && (
        <button onClick={onTicketClose} className="btn btn-block btn-danger">
          Close Ticket
        </button>
      )}
    </div>
  );
};

export default Ticket;
