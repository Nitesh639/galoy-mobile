import { PropsWithChildren } from "react"
import { useIsAuthed } from "./is-authed-context"
import { LevelContextProvider } from "./level-context"
import { gql } from "@apollo/client"
import { useLevelQuery, useUserDeviceAccountCreateMutation } from "./generated"
import * as React from "react"
import { useAppConfig } from "@app/hooks"

gql`
  query level {
    me {
      id
      defaultAccount {
        id
        level
      }
    }
  }

  mutation userDeviceAccountCreate($input: UserDeviceAccountCreateInput!) {
    userDeviceAccountCreate(input: $input) {
      authToken
      errors {
        message
      }
    }
  }
`

export const LevelContainer: React.FC<PropsWithChildren> = ({ children }) => {
  const isAuthed = useIsAuthed()
  const { saveToken } = useAppConfig()

  const isLevel0 = isAuthed

  const { data } = useLevelQuery({ fetchPolicy: "cache-only" })

  const level1 = data?.me?.defaultAccount?.level
  const isLevel1 = typeof level1 === "number" && level1 >= 1

  const [userDeviceAccountCreate] = useUserDeviceAccountCreateMutation({
    fetchPolicy: "no-cache",
  })

  React.useEffect(() => {
    if (!userDeviceAccountCreate || !saveToken || isLevel0) {
      return
    }

    ;(async () => {
      const { data } = await userDeviceAccountCreate({
        variables: {
          input: {
            deviceId: "deviceId",
          },
        },
      })

      const token = data?.userDeviceAccountCreate.authToken

      if (token) {
        //   analytics().logLogin({ method: "phone" })
        saveToken(token)
      } else {
        console.error(
          data?.userDeviceAccountCreate.errors,
          "error creating userDeviceAccount",
        )
      }
    })()
  }, [userDeviceAccountCreate, saveToken, isLevel0])

  return (
    <LevelContextProvider value={{ isLevel0, isLevel1 }}>{children}</LevelContextProvider>
  )
}
