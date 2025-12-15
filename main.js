const express = require("express");
const { randomUUID } = require("node:crypto");
const port = 3000;
const fs = require("node:fs");
const path = require("node:path");
const app = express();
app.use(express.json());
//Q5. Create an API that gets all users from the JSON file. o URL: GET /user
app.get('/user', (req, res, next) => {
  let data = '';
  const reader = fs.createReadStream(path.resolve('./users.json'), { encoding: "utf-8" });
  reader.on('data', (chunk) => {
    data += chunk;
  })
  reader.on('end', () => {
    if (!data.trim()) {
      return res.status(200).json({ users: [] });
    }
    const parsedData = JSON.parse(data);
    return res.status(200).json({ message: "Done", allUsers: parsedData.users })

  })
  reader.on("error", () => {
    return res.status(500).json({ message: "Failed to read file." })
  })

});
//Q4. Create an API that gets a user by their name. The name will be provided as a query parameter. URL: GET /user/getByName
app.get('/user/getByName', (req, res, next) => {
  let data = ''
  const reader = fs.createReadStream(path.resolve('./users.json'), { encoding: "utf-8" });
  reader.on('data', (chunk) => {
    data += chunk;

  })
  reader.on('end', () => {
    if (!data.trim()) {
      return res.status(200).json({ users: [] });
    }
    const parsedData = JSON.parse(data);
    const name = req.query.name;
    if (!name) {
      return res.status(400).json({ message: "Name is required" })

    }
    let users = parsedData.users || []
    const matched = users.filter(user => user.name.toLowerCase() === name.toLowerCase());
    if (matched.length === 0) {
      return res.status(404).json({ message: "user not found" });

    }
    return res.status(200).json({ message: "user is found", matched });



  })
  reader.on("error", () => {
    return res.status(500).json({ message: "Failed to read file." })
  })

})
//Q6. Create an API that filters users by minimum age.URL: GET /user/filter
app.get('/user/filter', (req, res, next) => {
  let data = '';
  const reader = fs.createReadStream(path.resolve('./users.json'), { encoding: "utf-8" });
  reader.on("data", (chunk) => {
    data += chunk;
  })
  reader.on("end", () => {
    if (!data.trim()) {
      return res.status(200).json({ users: [] })
    }
    const parsedData = JSON.parse(data);
    const minAge = parseInt(req.query.minAge);
    let users = parsedData.users || [];
    if (!minAge) {
      return res.status(400).json({ message: "minAge is not found" })
    }
    const matchedAge = users.filter(user => user.age >= minAge)
    if (matchedAge.length === 0) {
      return res.status(404).json({ message: "user not found" });

    }
    return res.status(200).json({ message: "Done", matchedAge })

  })




})
//Q7. Create an API that gets User by ID .URL: GET /user/:id
app.get('/user/:id', (req, res, next) => {
  let data = ''
  const reader = fs.createReadStream(path.resolve('./users.json'), { encoding: "utf-8" });
  reader.on('data', (chunk) => {
    data += chunk;

  })
  reader.on('end', () => {
    if (!data.trim()) {
      return res.status(200).json({ users: [] });
    }
    const parsedData = JSON.parse(data);
    const id = req.params.id;
    if (!id) {
      return res.status(400).json({ message: "ID is required" })

    }
    let users = parsedData.users || []
    const matchedID = users.find(user => user.id === id);
    if (matchedID) {
      return res.status(200).json({ message: "user is found", matchedID });


    }
    return res.status(404).json({ message: "user not found" });

  })
  reader.on("error", () => {
    return res.status(500).json({ message: "Failed to read file." })
  })

})
//Q1.1. Create an API that adds a new user to your users stored in a JSON file
app.post('/user', (req, res, next) => {
  let data = '';
  const reader = fs.createReadStream(path.resolve('./users.json'), { encoding: "utf-8" });

  reader.on('data', chunk => {
    data += chunk;
  });

  reader.on('end', () => {
    let parsedData = { users: [] };
    if (data.trim()) {
      parsedData = JSON.parse(data);
    }

    const { name, password, email, age } = req.body;
    if (!name || !age || !email || !password) {
      return res.status(400).json({ message: "all fields are required" });
    }
    const existingUser = parsedData.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      return res.status(409).json({ message: "Email is already exist" });
    }

    const newUser = {
      id: randomUUID(),
      name,
      email,
      password,
      age
    };

    parsedData.users.push(newUser);

    const writer = fs.createWriteStream(path.resolve('./users.json'));
    writer.write(JSON.stringify(parsedData, null, 2));
    writer.end();

    writer.on('finish', () => {
      res.status(201).json({ message: "User added", user: newUser });
    });
  });
  reader.on("error", () => {
    return res.status(500).json({ message: "Failed to read file" });
  });
})
//Q2. Create an API that updates an existing user's name, age, or email by their ID. The user ID should be retrieved from the params
app.patch('/user/:id', (req, res, next) => {
  const id = req.params.id;
  let data = '';
  const reader = fs.createReadStream(path.resolve('./users.json'), { encoding: "utf-8" });
  reader.on('data', (chunk) => {
    data += chunk;
  })
  reader.on("end", () => {
    if (!data.trim()) {
      return res.status(404).json({ message: "No users found" });
    }
    const parsedData = JSON.parse(data);
    const { name, age, email, password } = req.body;

    let users = parsedData.users || [];
    const user = users.find(user => user.id === id)
    if (!user) {
      return res.status(404).json({ message: "user not found" });

    }
    user.name = name ?? user.name;
    user.email = email ?? user.email;
    user.password = password ?? user.password;
    user.age = age ?? user.age;

    const writer = fs.createWriteStream(path.resolve('./users.json'));
    writer.write(JSON.stringify(parsedData, null, 2));
    writer.end();

    writer.on('finish', () => {
      res.status(200).json({ message: "User updated", user });
    });

    writer.on('error', () => {
      return res.status(500).json({ message: "Failed to write file." });
    });


  })
  reader.on("error", () => {
    return res.status(500).json({ message: "Failed to read file" });
  });
})
app.delete('/user{/:id}', (req, res, next) => {
  let id =req.params.id ||req.body.id ;
  let data = '';
  const reader = fs.createReadStream(path.resolve('./users.json'), { encoding: "utf-8" });

  reader.on('data', (chunk) => {
    data += chunk;
  });

  reader.on('end', () => {
    let parsedData = { users: [] };
    if (data.trim()) {
      parsedData = JSON.parse(data);
    }
    let users =parsedData.users;
    const userIndex=users.findIndex(user=>user.id===id)
    if(userIndex===-1){
      return res.status(404).json("User ID is not found")
      
    }
    users.splice(userIndex,1);
    const writer = fs.createWriteStream(path.resolve('./users.json'));
    writer.write(JSON.stringify(parsedData, null, 2));
    writer.end();

    writer.on('finish', () => {
      return res.status(200).json({message:"User deleted successfully"});
      
    });
  });
  reader.on("error", () => {
    return res.status(500).json({ message: "Failed to read file" });
  });
  

});
app.all('{/*dummy}',(req,res,next)=>{
  return res.status(404).json({message:"Invalid routing"})

})


app.listen(port, () => {
  console.log(`server is running on port ::${port}`)
})
