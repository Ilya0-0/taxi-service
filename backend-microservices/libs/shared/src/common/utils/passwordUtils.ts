import * as bcrypt from 'bcrypt';

export const hashPassword = (password: string) => {
	const passwordHash = bcrypt.hashSync(password, bcrypt.genSaltSync());
	return passwordHash;
};

export const comparePasswords = (password: string, otherPassword: string) => {
	return bcrypt.compareSync(password, otherPassword);
};
