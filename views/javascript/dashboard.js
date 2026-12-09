const logoutBtn = document.getElementById('logoutBtn');
const message = document.getElementById('message');
const openBtn = document.getElementById('openFormBtn');
const bookingDialog = document.getElementById('booking-dialog');
const closeBtn = document.getElementById('close-dialog');
const cancelBtn = document.getElementById('cancel');
const successMsgSection = document.getElementById('successMsgSection')
const successMsg = document.getElementById('successMessage');

const editDialog = document.getElementById('edit-dialog');
const closeEdit = document.getElementById('close-editDialog')

const bookingsBody = document.getElementById('bookingsBody');

const editForm = document.getElementById('editBookingForm');

logoutBtn.addEventListener('click', async () => {
    try {
        const response = await fetch('/logout', {
            method: "POST"
        })

        const data = await response.json();

        if (response.ok) {
            window.location.href = '../pages/login.html'
        } else {
            message.innerText = `${data.message}`;
        }
    } catch (err) {
        successMsg.innerText = err.message;
        successMsgSection.style.display = 'flex';
    }
})

async function getBookings() {
    let str = '';
    let bookingTableStr = '';

    const userNav = document.getElementById('userNav');

    try {
        const response = await fetch('/dashboard');
        const data = await response.json()
        if (!response.ok) {
            document.getElementById('loginBtn').style.display = 'flex';
            document.getElementById('logoutBtn').style.display = 'none';
            document.getElementById('userName').style.display = 'none';
            document.getElementById('bookingSummary').style.display = 'none';
            document.getElementById('bookingListSection').style.display = 'none';


            throw new Error(data.message);
        }

        userNav.innerText = `${data.name}`

        const bookings = data.bookings;

        document.getElementById('totalCount').innerText = data.total;
        document.getElementById('confirmedCount').innerText = data.confirmed;
        document.getElementById('cancelledCount').innerText = data.cancelled;
        document.getElementById('pendingCount').innerText = data.pending;


        if (!bookings.length) {
            document.getElementById('bookingListSection').innerHTML = `<h1 class="text-2xl font-[Bricolage_Grotesque] font-bold">No bookings for this user</h1>`
        } else {

            bookings.forEach((booking) => {

                let statusStyle;
                let badgeStyle;
                if (booking.status === 'confirmed') {
                    badgeStyle = 'inline-flex items-center gap-2 rounded-full bg-[#DDF3E7] px-3 py-1 text-sm font-semibold text-[#0B6B43]'
                    statusStyle = 'size-2 rounded-full bg-[#0B6B43]'
                } else if (booking.status === 'pending') {
                    badgeStyle = 'inline-flex items-center gap-2 rounded-full bg-[#DDF3E7] px-3 py-1 text-sm font-semibold text-[#7A4E00]'
                    statusStyle = 'size-2 rounded-full bg-[#7A4E00]'
                } else {
                    badgeStyle = 'inline-flex items-center gap-2 rounded-full bg-[#DDF3E7] px-3 py-1 text-sm font-semibold text-[#A3211A]'
                    statusStyle = 'size-2 rounded-full bg-[#A3211A]'
                }

                str += `
           
                <tr class="hover:bg-[#FAF6F0]">
                            <td class="px-6 py-4 font-semibold">${booking.eventName}</td>
                            <td class="px-6 py-4 text-[#3A384D]">${new Date(booking.eventDate).toISOString().split('T')[0]}</td>
                            <td class="px-6 py-4 text-[#3A384D]">${booking.location}</td>
                            <td class="px-6 py-4 text-[#3A384D]">${booking.ticketCount}</td>
                            <td class="px-6 py-4">
                                <span
                                    class="${badgeStyle}">
                                    <span class="${statusStyle}"></span>${booking.status}
                                </span>
                            </td>
                            <td class="px-6 py-4">
                                <div class="flex justify-end gap-2">
                                    <button type="button" onclick="editBooking('${booking._id}')"
                                        class="rounded-lg px-3 py-2 text-sm font-semibold text-[#4033D6] hover:cursor-pointer hover:bg-[#ECEAFD]">Edit</button>
                                    <button type="button" data-id="${booking._id}" onclick="deleteBooking('${booking._id}')"
                                        class="rounded-lg px-3 py-2 text-sm font-semibold text-[#B3261E] hover:cursor-pointer hover:bg-[#FBE0DD]">Delete</button>
                                </div>
                            </td>
                        </tr>
            
            `


            })
        }
        bookingsBody.innerHTML = str;
    } catch (err) {
        console.log(err);
        successMsg.innerText = `${err.message}`
        successMsgSection.style.display = 'flex';
    }
}



const addBookingForm = document.getElementById('addBookingForm');

openBtn.addEventListener('click', () => {
    bookingDialog.showModal()
})

closeBtn.addEventListener('click', () => {
    bookingDialog.close()
    successMsgSection.style.display = 'flex';
    successMsg.innerText = "Closed form"
})

cancelBtn.addEventListener('click', () => {
    bookingDialog.close();
})

document.getElementById('closeMsgBtn').addEventListener('click', () => {
    successMsgSection.style.display = 'none';
})

addBookingForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const eventName = document.getElementById('eventName').value;
    const eventDate = document.getElementById('eventDate').value;
    const location = document.getElementById('location').value;
    const ticketCount = Number(document.getElementById('tickets').value);
    const status = document.getElementById('status').value;

    try {

        const response = await fetch('/booking', {
            method: "POST",
            headers: {
                'Content-Type': "application/json"
            },
            body: JSON.stringify({
                eventName,
                eventDate,
                location,
                ticketCount,
                status
            })
        });
        const data = await response.json();

        if (response.ok) {
            window.location.href = '../pages/dashboard.html'
            successMsgSection.style.display = 'flex';
            successMsg.innerText = `${data.message}`
        } else {
            throw new Error(data.message);
        }

    } catch (err) {
        console.log(err);
        successMsg.innerText = err.message;
        successMsgSection.style.display = 'flex';
    }
})


async function editBooking(id) {
    editDialog.showModal();

    try {
        const response = await fetch(`/booking/${id}`);
        const data = await response.json()

        if (!response.ok) {
            throw new Error(data.message);
        }

        document.getElementById('editEventName').value = data.booking.eventName;
        document.getElementById('editEventDate').value = new Date(data.booking.eventDate).toISOString().split('T')[0];
        document.getElementById('editLocation').value = data.booking.location;
        document.getElementById('editTickets').value = data.booking.ticketCount;
        document.getElementById('editStatus').value = data.booking.status;

        editForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const eventName = document.getElementById('editEventName').value;
            const eventDate = document.getElementById('editEventDate').value;
            const location = document.getElementById('editLocation').value;
            const ticketCount = Number(document.getElementById('editTickets').value);
            const status = document.getElementById('editStatus').value;

            const response = await fetch(`/booking/${id}`, {
                method: "PUT",
                headers: {
                    'Content-Type': "application/json"
                },
                body: JSON.stringify({
                    eventName,
                    eventDate,
                    location,
                    ticketCount,
                    status
                })
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            window.location.reload();
        })
    } catch (err) {
        successMsg.innerText = err.message;
        successMsgSection.style.display = 'flex';
    }
}

document.getElementById('close-editDialog').addEventListener('click', () => {
    editDialog.close();
})


async function deleteBooking(id) {
    try {
        const response = await fetch(`/booking/${id}`, {
            method: "DELETE"
        })

        const data = await response.json()
        if (!response.ok) {
            throw new Error(data.message)
        }
        window.location.reload();
        successMsg.innerText = data.message;
        successMsgSection.style.display = 'flex';

    } catch (error) {
        console.log(error)
        successMsg.innerText = error.message;
        successMsgSection.style.display = 'flex';
    }
}




getBookings();