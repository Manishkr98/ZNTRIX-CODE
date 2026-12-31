import Task from "../models/task.model.js"

export const addTask = async (req, res) => {
    try {
        const { title, description, priority,status } = req.body

        if (!title || !description || !priority) {
            return res.send(409).json({ message: 'all field are required' })
        }

        if(!req.user?._id){
            return res.status(401).json({ message: "Unauthorized user" });
        }

        const addtask = await Task.create({
            title,
            description,
            priority,
            status,
            user: req.user?._id
        })
       
        return res.status(200).json({ message: 'task added successfully', task: addtask })


    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: 'task not added' })
    }
}

