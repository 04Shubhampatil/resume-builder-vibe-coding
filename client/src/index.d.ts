interface SignUpParams {
    name: string;
    email: string;
    password: string;
}

interface SignInParams {
    email: string;
    password: string;
}

type FormType = "sign-up" | "sign-in";