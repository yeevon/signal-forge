CREATE USER :db_user WITH ENCRYPTED PASSWORD :'db_password';
CREATE DATABASE :db_name OWNER :db_user;

\c :db_name
SET ROLE :db_user;