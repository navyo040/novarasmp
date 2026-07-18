const ADMIN_USER = "admin";
const ADMIN_PASS = "leoka312";

const COOKIE_NAME = "novara_admin_session";
const SESSION_TOKEN = "novara-secure-token-2026";


export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);

  const cookie = request.headers.get("Cookie") || "";
  const isLoggedIn = cookie.includes(
    `${COOKIE_NAME}=${SESSION_TOKEN}`
  );


  // Ha már belépett és újra adminra megy
  if (isLoggedIn && url.pathname === "/admin") {
    return Response.redirect(url.origin + "/admin/dashboard", 302);
  }


  // Belépés
  if (request.method === "POST" && url.pathname === "/admin") {

    const form = await request.formData();

    const username = form.get("username");
    const password = form.get("password");


    if (
      username === ADMIN_USER &&
      password === ADMIN_PASS
    ) {

      return new Response(null, {
        status: 302,
        headers: {
          "Location": "/admin/dashboard",
          "Set-Cookie":
          `${COOKIE_NAME}=${SESSION_TOKEN}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=86400`
        }
      });

    } else {

      return new Response(
        loginPage(true),
        {
          headers:{
            "Content-Type":"text/html;charset=UTF-8"
          }
        }
      );

    }
  }



  // Dashboard
  if (
    url.pathname === "/admin/dashboard"
  ) {

    if(!isLoggedIn){
      return Response.redirect(
        url.origin + "/admin",
        302
      );
    }


    return new Response(
`
<!DOCTYPE html>
<html lang="hu">
<head>
<meta charset="UTF-8">
<title>NovaraHU Admin</title>

<style>

body{
background:#111;
color:white;
font-family:Arial;
text-align:center;
padding:50px;
}

.box{
background:#1b1b1b;
border:2px solid #7b2cbf;
border-radius:15px;
padding:40px;
max-width:500px;
margin:auto;
}

button{
background:#7b2cbf;
color:white;
border:none;
padding:12px 25px;
border-radius:8px;
cursor:pointer;
}

</style>

</head>

<body>

<div class="box">

<h1>🔒 NovaraHU Admin</h1>

<p>Sikeres bejelentkezés!</p>

<p>
Itt lesz majd az admin vezérlőpult.
</p>


<a href="/admin/logout">
<button>Kijelentkezés</button>
</a>


</div>

</body>
</html>
`,
{
headers:{
"Content-Type":"text/html;charset=UTF-8"
}
});

}



  // Kijelentkezés

if(
url.pathname === "/admin/logout"
){

return new Response(null,{
status:302,
headers:{
"Location":"/",
"Set-Cookie":
`${COOKIE_NAME}=; Path=/; Max-Age=0`
}
});

}




// Login oldal

return new Response(
loginPage(false),
{
headers:{
"Content-Type":"text/html;charset=UTF-8"
}
}
);



}



function loginPage(error){

return `

<!DOCTYPE html>

<html lang="hu">

<head>

<meta charset="UTF-8">

<title>NovaraHU Admin Login</title>


<style>

body{

background:#111;
color:white;
height:100vh;
display:flex;
align-items:center;
justify-content:center;
font-family:Arial;

}


.box{

background:#1c1c1c;
border:2px solid #7b2cbf;
padding:30px;
border-radius:15px;
width:300px;
text-align:center;

}


input{

width:100%;
padding:12px;
margin:10px 0;
background:#222;
color:white;
border:1px solid #7b2cbf;
border-radius:5px;

}


button{

width:100%;
padding:12px;
background:#7b2cbf;
color:white;
border:0;
border-radius:5px;
font-weight:bold;

}


.error{

color:red;
margin-top:15px;

}


</style>


</head>


<body>


<div class="box">

<h2>🔐 Admin Belépés</h2>


<form method="POST">


<input 
name="username"
placeholder="Felhasználónév"
required>


<input 
type="password"
name="password"
placeholder="Jelszó"
required>


<button>
Belépés
</button>


</form>


${error ? 
"<div class='error'>Hibás adatok!</div>"
:
""}


</div>


</body>

</html>

`;

}