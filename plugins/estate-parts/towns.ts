import createProjectsRepo from '@/repositories/towns/projects';
import createTownDetailsRepo from '@/repositories/towns/details';


export default function(appFetch: typeof $fetch) {
  const projects = createProjectsRepo(appFetch);

  return {
    projects,
    ...createTownDetailsRepo(appFetch),
  }
}
